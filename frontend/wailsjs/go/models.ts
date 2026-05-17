export namespace main {
	
	export class CaptureFrame {
	    data: string;
	    width: number;
	    height: number;
	
	    static createFrom(source: any = {}) {
	        return new CaptureFrame(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.data = source["data"];
	        this.width = source["width"];
	        this.height = source["height"];
	    }
	}
	export class DisplayInfo {
	    id: number;
	    name: string;
	    width: number;
	    height: number;
	    isPrimary: boolean;
	
	    static createFrom(source: any = {}) {
	        return new DisplayInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.width = source["width"];
	        this.height = source["height"];
	        this.isPrimary = source["isPrimary"];
	    }
	}
	export class RecordConfig {
	    captureMode: string;
	    displayId: number;
	    windowId: number;
	    width: number;
	    height: number;
	    fps: number;
	    codec: string;
	    bitrate: number;
	    preset: string;
	
	    static createFrom(source: any = {}) {
	        return new RecordConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.captureMode = source["captureMode"];
	        this.displayId = source["displayId"];
	        this.windowId = source["windowId"];
	        this.width = source["width"];
	        this.height = source["height"];
	        this.fps = source["fps"];
	        this.codec = source["codec"];
	        this.bitrate = source["bitrate"];
	        this.preset = source["preset"];
	    }
	}
	export class WindowInfo {
	    id: number;
	    name: string;
	    width: number;
	    height: number;
	
	    static createFrom(source: any = {}) {
	        return new WindowInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.name = source["name"];
	        this.width = source["width"];
	        this.height = source["height"];
	    }
	}

}

