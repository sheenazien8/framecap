//go:build darwin

package main

/*
#cgo LDFLAGS: -framework CoreGraphics -framework CoreFoundation
#include <dlfcn.h>
#include <stdint.h>
#include <stdlib.h>
#include <CoreGraphics/CoreGraphics.h>

typedef uint32_t CGWindowID;

typedef CFArrayRef (*cgWindowListCopyWindowInfo_t)(uint32_t, CGWindowID);
typedef CGImageRef (*cgDisplayCreateImage_t)(CGDirectDisplayID);
typedef CGImageRef (*cgWindowListCreateImage_t)(CGRect, uint32_t, CGWindowID, uint32_t);
typedef CGError (*cgGetActiveDisplayList_t)(uint32_t, CGDirectDisplayID *, uint32_t *);
typedef CGRect (*cgDisplayBounds_t)(CGDirectDisplayID);
typedef CGDirectDisplayID (*cgMainDisplayID_t)(void);

static cgWindowListCopyWindowInfo_t pCGWindowListCopyWindowInfo;
static cgDisplayCreateImage_t pCGDisplayCreateImage;
static cgWindowListCreateImage_t pCGWindowListCreateImage;
static cgGetActiveDisplayList_t pCGGetActiveDisplayList;
static cgDisplayBounds_t pCGDisplayBounds;
static cgMainDisplayID_t pCGMainDisplayID;

static void loadSymbols(void) {
    static int loaded = 0;
    if (loaded) return;
    loaded = 1;

    void *cg = dlopen("/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics", RTLD_LAZY);
    if (!cg) return;

    pCGWindowListCopyWindowInfo = (cgWindowListCopyWindowInfo_t)dlsym(cg, "CGWindowListCopyWindowInfo");
    pCGDisplayCreateImage = (cgDisplayCreateImage_t)dlsym(cg, "CGDisplayCreateImage");
    pCGWindowListCreateImage = (cgWindowListCreateImage_t)dlsym(cg, "CGWindowListCreateImage");
    pCGGetActiveDisplayList = (cgGetActiveDisplayList_t)dlsym(cg, "CGGetActiveDisplayList");
    pCGDisplayBounds = (cgDisplayBounds_t)dlsym(cg, "CGDisplayBounds");
    pCGMainDisplayID = (cgMainDisplayID_t)dlsym(cg, "CGMainDisplayID");
}

typedef struct {
    void *data;
    int width;
    int height;
    int stride;
} RawImage;

static RawImage captureDisplayImage(uint32_t displayID) {
    loadSymbols();
    if (!pCGDisplayCreateImage) { RawImage e = {NULL,0,0,0}; return e; }

    CGImageRef img = pCGDisplayCreateImage(displayID);
    if (!img) { RawImage e = {NULL,0,0,0}; return e; }

    size_t w = CGImageGetWidth(img);
    size_t h = CGImageGetHeight(img);
    size_t stride = w * 4;
    void *buf = malloc(stride * h);
    if (!buf) { CGImageRelease(img); RawImage e = {NULL,0,0,0}; return e; }

    CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
    CGContextRef ctx = CGBitmapContextCreate(buf, w, h, 8, stride, cs, kCGImageAlphaPremultipliedFirst | kCGBitmapByteOrder32Little);
    CGColorSpaceRelease(cs);
    if (!ctx) { CGImageRelease(img); free(buf); RawImage e = {NULL,0,0,0}; return e; }

    CGContextDrawImage(ctx, CGRectMake(0,0,w,h), img);
    CGContextRelease(ctx);
    CGImageRelease(img);

    RawImage out = {buf, (int)w, (int)h, (int)stride};
    return out;
}

static RawImage captureWindowImage(uint32_t windowID) {
    loadSymbols();
    if (!pCGWindowListCreateImage) { RawImage e = {NULL,0,0,0}; return e; }

    CGImageRef img = pCGWindowListCreateImage(
        CGRectNull,
        kCGWindowListOptionIncludingWindow,
        windowID,
        kCGWindowImageBoundsIgnoreFraming | kCGWindowImageNominalResolution
    );
    if (!img) { RawImage e = {NULL,0,0,0}; return e; }

    size_t w = CGImageGetWidth(img);
    size_t h = CGImageGetHeight(img);
    size_t stride = w * 4;
    void *buf = malloc(stride * h);
    if (!buf) { CGImageRelease(img); RawImage e = {NULL,0,0,0}; return e; }

    CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
    CGContextRef ctx = CGBitmapContextCreate(buf, w, h, 8, stride, cs, kCGImageAlphaPremultipliedFirst | kCGBitmapByteOrder32Little);
    CGColorSpaceRelease(cs);
    if (!ctx) { CGImageRelease(img); free(buf); RawImage e = {NULL,0,0,0}; return e; }

    CGContextDrawImage(ctx, CGRectMake(0,0,w,h), img);
    CGContextRelease(ctx);
    CGImageRelease(img);

    RawImage out = {buf, (int)w, (int)h, (int)stride};
    return out;
}

static void freeRawImage(RawImage img) {
    if (img.data) free(img.data);
}

typedef struct {
    uint32_t id;
    int x, y, width, height;
    int isPrimary;
} CDisplay;

static int getDisplayList(CDisplay *out, int max) {
    loadSymbols();
    if (!pCGGetActiveDisplayList || !pCGDisplayBounds || !pCGMainDisplayID) return 0;

    uint32_t count = 0;
    CGDirectDisplayID ids[16];
    pCGGetActiveDisplayList(16, ids, &count);
    if (count > max) count = max;

    CGDirectDisplayID mainID = pCGMainDisplayID();
    for (uint32_t i = 0; i < count; i++) {
        CGRect b = pCGDisplayBounds(ids[i]);
        out[i].id = ids[i];
        out[i].x = (int)b.origin.x;
        out[i].y = (int)b.origin.y;
        out[i].width = (int)b.size.width;
        out[i].height = (int)b.size.height;
        out[i].isPrimary = (ids[i] == mainID) ? 1 : 0;
    }
    return (int)count;
}

typedef struct {
    uint32_t id;
    int width, height;
    char name[256];
} CWindow;

static int getWindowList(CWindow *out, int max) {
    loadSymbols();
    if (!pCGWindowListCopyWindowInfo) return 0;

    CFArrayRef arr = pCGWindowListCopyWindowInfo(
        kCGWindowListOptionOnScreenOnly | kCGWindowListExcludeDesktopElements,
        0
    );
    if (!arr) return 0;

    CFIndex total = CFArrayGetCount(arr);
    int n = 0;
    for (CFIndex i = 0; i < total && n < max; i++) {
        CFDictionaryRef dict = (CFDictionaryRef)CFArrayGetValueAtIndex(arr, i);

        CFNumberRef layerRef = (CFNumberRef)CFDictionaryGetValue(dict, kCGWindowLayer);
        int32_t layer = 0;
        if (layerRef) CFNumberGetValue(layerRef, kCFNumberSInt32Type, &layer);
        if (layer != 0) continue;

        CFNumberRef widRef = (CFNumberRef)CFDictionaryGetValue(dict, kCGWindowNumber);
        uint32_t wid = 0;
        if (widRef) CFNumberGetValue(widRef, kCFNumberSInt32Type, &wid);
        if (wid == 0) continue;

        CFStringRef nameRef = (CFStringRef)CFDictionaryGetValue(dict, kCGWindowName);
        if (!nameRef) continue;
        if (CFStringGetLength(nameRef) == 0) continue;

        CFDictionaryRef boundsDict = (CFDictionaryRef)CFDictionaryGetValue(dict, kCGWindowBounds);
        int bw = 0, bh = 0;
        if (boundsDict) {
            CFNumberRef wRef = (CFNumberRef)CFDictionaryGetValue(boundsDict, CFSTR("Width"));
            CFNumberRef hRef = (CFNumberRef)CFDictionaryGetValue(boundsDict, CFSTR("Height"));
            double v;
            if (wRef && CFNumberGetValue(wRef, kCFNumberDoubleType, &v)) bw = (int)v;
            if (hRef && CFNumberGetValue(hRef, kCFNumberDoubleType, &v)) bh = (int)v;
        }

        out[n].id = wid;
        out[n].width = bw;
        out[n].height = bh;
        CFStringGetCString(nameRef, out[n].name, 256, kCFStringEncodingUTF8);
        n++;
    }
    CFRelease(arr);
    return n;
}
*/
import "C"

import (
	"bytes"
	"encoding/base64"
	"fmt"
	"image"
	"image/png"
	"sync"
	"unsafe"
)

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

var captureMu sync.Mutex

func (a *App) GetDisplays() []DisplayInfo {
	captureMu.Lock()
	defer captureMu.Unlock()

	var cDisplays [16]C.CDisplay
	n := C.getDisplayList(&cDisplays[0], 16)

	displays := make([]DisplayInfo, n)
	for i := 0; i < int(n); i++ {
		displays[i] = DisplayInfo{
			ID:        uint32(cDisplays[i].id),
			Name:      fmt.Sprintf("Display %d", i+1),
			Width:     int(cDisplays[i].width),
			Height:    int(cDisplays[i].height),
			IsPrimary: cDisplays[i].isPrimary != 0,
		}
	}
	return displays
}

func (a *App) GetWindows() []WindowInfo {
	captureMu.Lock()
	defer captureMu.Unlock()

	var cWindows [128]C.CWindow
	n := C.getWindowList(&cWindows[0], 128)

	windows := make([]WindowInfo, n)
	for i := 0; i < int(n); i++ {
		windows[i] = WindowInfo{
			ID:     uint32(cWindows[i].id),
			Name:   C.GoString(&cWindows[i].name[0]),
			Width:  int(cWindows[i].width),
			Height: int(cWindows[i].height),
		}
	}
	return windows
}

func (a *App) CaptureDisplayFrame(displayID uint32) *CaptureFrame {
	captureMu.Lock()
	defer captureMu.Unlock()

	raw := C.captureDisplayImage(C.uint32_t(displayID))
	if raw.data == nil {
		return nil
	}
	defer C.freeRawImage(raw)

	return rawToFrame(raw)
}

func (a *App) CaptureWindowFrame(windowID uint32) *CaptureFrame {
	captureMu.Lock()
	defer captureMu.Unlock()

	raw := C.captureWindowImage(C.uint32_t(windowID))
	if raw.data == nil {
		return nil
	}
	defer C.freeRawImage(raw)

	return rawToFrame(raw)
}

func captureRawFrame(mode string, displayID, windowID uint32) ([]byte, int, int, error) {
	captureMu.Lock()
	defer captureMu.Unlock()

	var raw C.RawImage
	if mode == "window" {
		raw = C.captureWindowImage(C.uint32_t(windowID))
	} else {
		raw = C.captureDisplayImage(C.uint32_t(displayID))
	}

	if raw.data == nil {
		return nil, 0, 0, fmt.Errorf("capture failed")
	}
	defer C.freeRawImage(raw)

	w := int(raw.width)
	h := int(raw.height)
	stride := int(raw.stride)

	src := unsafe.Slice((*byte)(raw.data), stride*h)
	dst := make([]byte, w*h*4)

	for y := 0; y < h; y++ {
		copy(dst[y*w*4:(y+1)*w*4], src[y*stride:y*stride+w*4])
	}

	return dst, w, h, nil
}

func rawToFrame(raw C.RawImage) *CaptureFrame {
	w := int(raw.width)
	h := int(raw.height)
	stride := int(raw.stride)
	length := stride * h
	data := unsafe.Slice((*byte)(raw.data), length)

	img := image.NewNRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y++ {
		for x := 0; x < w; x++ {
			src := y*stride + x*4
			dst := y*img.Stride + x*4
			img.Pix[dst+0] = data[src+2]
			img.Pix[dst+1] = data[src+1]
			img.Pix[dst+2] = data[src+0]
			img.Pix[dst+3] = data[src+3]
		}
	}

	var buf bytes.Buffer
	png.Encode(&buf, img)
	return &CaptureFrame{
		Data:   base64.StdEncoding.EncodeToString(buf.Bytes()),
		Width:  w,
		Height: h,
	}
}
