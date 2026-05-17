//go:build !darwin

package main

type DisplayInfo struct {
	ID        uint32 `json:"id"`
	Name      string `json:"name"`
	Width     int    `json:"width"`
	Height    int    `json:"height"`
	IsPrimary bool   `json:"isPrimary"`
}

type WindowInfo struct {
	ID     uint32 `json:"id"`
	Name   string `json:"name"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
}

type CaptureFrame struct {
	Data   string `json:"data"`
	Width  int    `json:"width"`
	Height int    `json:"height"`
}

func captureRawFrame(mode string, displayID, windowID uint32) ([]byte, int, int, error) {
	return nil, 0, 0, nil
}

func (a *App) GetDisplays() []DisplayInfo {
	return []DisplayInfo{
		{ID: 1, Name: "Display 1", Width: 1920, Height: 1080, IsPrimary: true},
	}
}

func (a *App) GetWindows() []WindowInfo {
	return nil
}

func (a *App) CaptureDisplayFrame(displayID uint32) *CaptureFrame {
	return nil
}

func (a *App) CaptureWindowFrame(windowID uint32) *CaptureFrame {
	return nil
}
