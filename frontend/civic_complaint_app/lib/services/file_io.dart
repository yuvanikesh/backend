// file_io.dart - used on mobile/desktop (non-web)
import 'dart:io';

typedef PlatformFile = File;

// Create a PlatformFile from a local path (non-web)
PlatformFile platformFileFromPath(String path) => File(path);

// Stub for consistent API with web file maker
PlatformFile platformFileFromBytes(List<int> bytes, String filename) => throw UnimplementedError('Use web implementation');

bool get isWebPlatform => false;