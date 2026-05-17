package main

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"sync"
	"sync/atomic"
	"time"

	wailsRuntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

type RecorderState int32

const (
	RecorderIdle RecorderState = iota
	RecorderRecording
	RecorderPaused
	RecorderStopping
)

type Recorder struct {
	ctx        context.Context
	cmd        *exec.Cmd
	stdin      io.WriteCloser
	stderrBuf  bytes.Buffer
	state      atomic.Int32
	elapsed    atomic.Int64
	frameCount atomic.Int64
	outputPath string
	width      int
	height     int

	timerStop  chan struct{}
	pollerStop chan struct{}
	ffDone     chan struct{}
	mu         sync.Mutex
	waitErr    error
}

func NewRecorder(ctx context.Context) *Recorder {
	return &Recorder{ctx: ctx}
}

func CheckFFmpeg() bool {
	_, err := exec.LookPath("ffmpeg")
	return err == nil
}

func defaultOutputDir() string {
	home, _ := os.UserHomeDir()
	return filepath.Join(home, "Videos", "CapRec")
}

func resolveCodec(requested string) string {
	if runtime.GOOS == "darwin" {
		return "h264_videotoolbox"
	}
	return "libx264"
}

func (r *Recorder) StartRecording(width, height, fps int, codec string, bitrate int, preset string) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	if r.state.Load() != int32(RecorderIdle) {
		return fmt.Errorf("recorder not idle")
	}

	r.width = width
	r.height = height

	dir := defaultOutputDir()
	os.MkdirAll(dir, 0755)

	ts := time.Now().Format("2006-01-02_15-04-05")
	r.outputPath = filepath.Join(dir, fmt.Sprintf("recording_%s.mp4", ts))

	encoder := resolveCodec(codec)

	args := []string{
		"-y",
		"-f", "rawvideo",
		"-pix_fmt", "bgra",
		"-s", fmt.Sprintf("%dx%d", width, height),
		"-r", fmt.Sprintf("%d", fps),
		"-i", "-",
		"-c:v", encoder,
	}

	if encoder == "h264_videotoolbox" {
		args = append(args,
			"-b:v", fmt.Sprintf("%dK", bitrate),
			"-allow_sw", "1",
		)
	} else {
		args = append(args,
			"-b:v", fmt.Sprintf("%dK", bitrate),
			"-preset", preset,
			"-pix_fmt", "yuv420p",
		)
	}

	args = append(args, r.outputPath)

	r.cmd = exec.Command("ffmpeg", args...)

	var err error
	r.stdin, err = r.cmd.StdinPipe()
	if err != nil {
		return fmt.Errorf("stdin pipe: %w", err)
	}

	r.stderrBuf.Reset()
	r.cmd.Stderr = &r.stderrBuf

	if err := r.cmd.Start(); err != nil {
		return fmt.Errorf("start ffmpeg: %w", err)
	}

	r.state.Store(int32(RecorderRecording))
	r.elapsed.Store(0)
	r.frameCount.Store(0)
	r.ffDone = make(chan struct{})
	r.waitErr = nil

	r.timerStop = make(chan struct{})
	go r.runTimer()

	r.pollerStop = make(chan struct{})
	go r.runFileSizePoller()

	go r.waitForFFmpeg()

	wailsRuntime.EventsEmit(r.ctx, "recording-state", "recording")

	return nil
}

func (r *Recorder) waitForFFmpeg() {
	err := r.cmd.Wait()
	r.mu.Lock()
	r.waitErr = err
	r.mu.Unlock()
	if r.ffDone != nil {
		close(r.ffDone)
	}
}

func (r *Recorder) FFmpegExited() bool {
	select {
	case <-r.ffDone:
		return true
	default:
		return false
	}
}

func (r *Recorder) FFmpegStderr() string {
	return r.stderrBuf.String()
}

func (r *Recorder) State() string {
	switch RecorderState(r.state.Load()) {
	case RecorderRecording:
		return "recording"
	case RecorderPaused:
		return "paused"
	case RecorderStopping:
		return "stopping"
	default:
		return "idle"
	}
}

func (r *Recorder) runTimer() {
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			if r.state.Load() == int32(RecorderRecording) {
				elapsed := r.elapsed.Add(1)
				wailsRuntime.EventsEmit(r.ctx, "timer", elapsed)
			}
		case <-r.timerStop:
			return
		}
	}
}

func (r *Recorder) runFileSizePoller() {
	ticker := time.NewTicker(500 * time.Millisecond)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			wailsRuntime.EventsEmit(r.ctx, "file-size", r.getFileSize())
		case <-r.pollerStop:
			return
		}
	}
}

func (r *Recorder) getFileSize() int64 {
	info, err := os.Stat(r.outputPath)
	if err != nil {
		return 0
	}
	return info.Size()
}

func (r *Recorder) WriteFrame(data []byte) error {
	if r.state.Load() != int32(RecorderRecording) {
		return nil
	}

	r.mu.Lock()
	stdin := r.stdin
	r.mu.Unlock()

	if stdin == nil {
		return fmt.Errorf("stdin not available")
	}

	_, err := stdin.Write(data)
	return err
}

func (r *Recorder) Pause() {
	if r.state.CompareAndSwap(int32(RecorderRecording), int32(RecorderPaused)) {
		wailsRuntime.EventsEmit(r.ctx, "recording-state", "paused")
	}
}

func (r *Recorder) Resume() {
	if r.state.CompareAndSwap(int32(RecorderPaused), int32(RecorderRecording)) {
		wailsRuntime.EventsEmit(r.ctx, "recording-state", "recording")
	}
}

func (r *Recorder) Stop() error {
	current := r.state.Load()
	if current == int32(RecorderIdle) || current == int32(RecorderStopping) {
		return nil
	}

	r.state.Store(int32(RecorderStopping))

	if r.timerStop != nil {
		close(r.timerStop)
		r.timerStop = nil
	}
	if r.pollerStop != nil {
		close(r.pollerStop)
		r.pollerStop = nil
	}

	r.mu.Lock()
	if r.stdin != nil {
		r.stdin.Close()
		r.stdin = nil
	}
	r.mu.Unlock()

	if r.ffDone != nil {
		<-r.ffDone
		r.ffDone = nil
	}

	frames := r.frameCount.Load()
	elapsed := r.elapsed.Load()

	r.state.Store(int32(RecorderIdle))

	stderr := r.stderrBuf.String()
	if stderr != "" {
		fmt.Fprintf(os.Stderr, "[CapRec] FFmpeg stderr:\n%s\n", stderr)
	}

	wailsRuntime.EventsEmit(r.ctx, "recording-state", "idle")
	wailsRuntime.EventsEmit(r.ctx, "recording-saved", r.outputPath)
	wailsRuntime.EventsEmit(r.ctx, "recording-stats", map[string]interface{}{
		"path":    r.outputPath,
		"frames":  frames,
		"elapsed": elapsed,
		"encoder": resolveCodec(""),
	})

	return nil
}
