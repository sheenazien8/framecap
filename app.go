package main

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"time"

	wailsRuntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

type RecordConfig struct {
	CaptureMode string `json:"captureMode"`
	DisplayID   uint32 `json:"displayId"`
	WindowID    uint32 `json:"windowId"`
	Width       int    `json:"width"`
	Height      int    `json:"height"`
	FPS         int    `json:"fps"`
	Codec       string `json:"codec"`
	Bitrate     int    `json:"bitrate"`
	Preset      string `json:"preset"`
}

type App struct {
	ctx         context.Context
	recorder    *Recorder
	recordCfg   RecordConfig
	capStop     chan struct{}
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	a.recorder = NewRecorder(ctx)

	ffmpegAvailable := CheckFFmpeg()
	wailsRuntime.EventsEmit(ctx, "ffmpeg-status", ffmpegAvailable)
}

func (a *App) shutdown(ctx context.Context) {
	a.stopCaptureLoop()
	a.recorder.Stop()
}

func (a *App) CheckFFmpeg() bool {
	return CheckFFmpeg()
}

func (a *App) StartRecording(config RecordConfig) error {
	a.recordCfg = config

	width := config.Width
	height := config.Height
	if width == 0 || height == 0 {
		return fmt.Errorf("invalid dimensions: %dx%d", width, height)
	}

	if err := a.recorder.StartRecording(width, height, config.FPS, config.Codec, config.Bitrate, config.Preset); err != nil {
		return err
	}

	a.startCaptureLoop()

	return nil
}

func (a *App) StopRecording() error {
	a.stopCaptureLoop()
	return a.recorder.Stop()
}

func (a *App) PauseRecording() {
	a.recorder.Pause()
}

func (a *App) ResumeRecording() {
	a.recorder.Resume()
}

func (a *App) OpenRecordingsFolder() {
	dir := defaultOutputDir()
	os.MkdirAll(dir, 0755)
	exec.Command("open", dir).Start()
}

func (a *App) startCaptureLoop() {
	a.capStop = make(chan struct{})
	go a.runCaptureLoop()
}

func (a *App) stopCaptureLoop() {
	if a.capStop != nil {
		close(a.capStop)
		a.capStop = nil
	}
}

func (a *App) runCaptureLoop() {
	fps := a.recordCfg.FPS
	if fps <= 0 {
		fps = 30
	}

	interval := time.Second / time.Duration(fps)
	ticker := time.NewTicker(interval)
	defer ticker.Stop()

	for {
		select {
		case <-a.capStop:
			return
		case <-ticker.C:
			if a.recorder.FFmpegExited() {
				stderr := a.recorder.FFmpegStderr()
				wailsRuntime.EventsEmit(a.ctx, "recording-error", stderr)
				return
			}

			state := a.recorder.State()

			switch state {
			case "recording":
				data, _, _, err := captureRawFrame(
					a.recordCfg.CaptureMode,
					a.recordCfg.DisplayID,
					a.recordCfg.WindowID,
				)
				if err != nil {
					continue
				}
				if err := a.recorder.WriteFrame(data); err != nil {
					stderr := a.recorder.FFmpegStderr()
					wailsRuntime.EventsEmit(a.ctx, "recording-error", stderr)
					return
				}
			case "stopping", "idle":
				return
			case "paused":
			}
		}
	}
}
