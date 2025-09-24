// file_io_web.dart - used on web
// No dart:io here; represent a file by bytes & name
typedef PlatformFile = ({List<int> bytes, String filename});

// Create a PlatformFile from bytes
PlatformFile platformFileFromBytes(List<int> bytes, String filename) => (bytes: bytes, filename: filename);

// Not applicable on web
Never platformFileFromPath(String path) => throw UnsupportedError('platformFileFromPath is not supported on web');

bool get isWebPlatform => true;