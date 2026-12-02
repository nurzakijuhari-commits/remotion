import {Config} from '@remotion/cli/config';

// Intermediate render: high-quality H.264 that FFmpeg re-encodes for TikTok (see scripts/encode.sh).
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(12);
Config.setPixelFormat('yuv420p');
Config.setOverwriteOutput(true);
