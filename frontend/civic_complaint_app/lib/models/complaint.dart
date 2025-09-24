class Complaint {
  final String? id;
  final String complaintId;
  final String title;
  final String description;
  final String category;
  final double latitude;
  final double longitude;
  final String status;
  final List<MediaFile> mediaUrl;
  final AssignedTo? assignedTo;
  final ReportedBy? reportedBy;
  final List<TimelineEvent> timeline;
  final bool isPublic;
  final int upvotes;
  final DateTime createdAt;
  final DateTime updatedAt;

  Complaint({
    this.id,
    required this.complaintId,
    required this.title,
    required this.description,
    required this.category,
    required this.latitude,
    required this.longitude,
    this.status = 'New',
    this.mediaUrl = const [],
    this.assignedTo,
    this.reportedBy,
    this.timeline = const [],
    this.isPublic = true,
    this.upvotes = 0,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Complaint.fromJson(Map<String, dynamic> json) {
    return Complaint(
      id: json['_id'],
      complaintId: json['complaint_id'] ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      category: json['category'] ?? 'Other',
      latitude: (json['latitude'] ?? 0.0).toDouble(),
      longitude: (json['longitude'] ?? 0.0).toDouble(),
      status: json['status'] ?? 'New',
      mediaUrl: (json['media_url'] as List<dynamic>?)
          ?.map((e) => MediaFile.fromJson(e))
          .toList() ?? [],
      assignedTo: json['assigned_to'] != null 
          ? AssignedTo.fromJson(json['assigned_to']) 
          : null,
      reportedBy: json['reportedBy'] != null 
          ? ReportedBy.fromJson(json['reportedBy']) 
          : null,
      timeline: (json['timeline'] as List<dynamic>?)
          ?.map((e) => TimelineEvent.fromJson(e))
          .toList() ?? [],
      isPublic: json['isPublic'] ?? true,
      upvotes: json['upvotes'] ?? 0,
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
      updatedAt: DateTime.parse(json['updatedAt'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'title': title,
      'description': description,
      'category': category,
      'latitude': latitude,
      'longitude': longitude,
      'reportedBy': reportedBy?.toJson(),
    };
  }
}

class MediaFile {
  final String type;
  final String filename;
  final String url;
  final DateTime uploadedAt;

  MediaFile({
    required this.type,
    required this.filename,
    required this.url,
    required this.uploadedAt,
  });

  factory MediaFile.fromJson(Map<String, dynamic> json) {
    return MediaFile(
      type: json['type'] ?? 'image',
      filename: json['filename'] ?? '',
      url: json['url'] ?? '',
      uploadedAt: DateTime.parse(json['uploadedAt'] ?? DateTime.now().toIso8601String()),
    );
  }
}

class AssignedTo {
  final String department;
  final String? officer;
  final DateTime assignedAt;

  AssignedTo({
    required this.department,
    this.officer,
    required this.assignedAt,
  });

  factory AssignedTo.fromJson(Map<String, dynamic> json) {
    return AssignedTo(
      department: json['department'] ?? '',
      officer: json['officer'],
      assignedAt: DateTime.parse(json['assignedAt'] ?? DateTime.now().toIso8601String()),
    );
  }
}

class ReportedBy {
  final String? name;
  final String? phone;
  final String? email;

  ReportedBy({
    this.name,
    this.phone,
    this.email,
  });

  factory ReportedBy.fromJson(Map<String, dynamic> json) {
    return ReportedBy(
      name: json['name'],
      phone: json['phone'],
      email: json['email'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'phone': phone,
      'email': email,
    };
  }
}

class TimelineEvent {
  final String status;
  final String message;
  final String updatedBy;
  final DateTime updatedAt;

  TimelineEvent({
    required this.status,
    required this.message,
    required this.updatedBy,
    required this.updatedAt,
  });

  factory TimelineEvent.fromJson(Map<String, dynamic> json) {
    return TimelineEvent(
      status: json['status'] ?? '',
      message: json['message'] ?? '',
      updatedBy: json['updatedBy'] ?? '',
      updatedAt: DateTime.parse(json['updatedAt'] ?? DateTime.now().toIso8601String()),
    );
  }
}
