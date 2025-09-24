import 'package:flutter/material.dart';
import 'screens/home_screen.dart';
import 'screens/complaint_form_screen.dart';
import 'screens/complaints_list_screen.dart';
import 'screens/demo_home_screen.dart';
import 'screens/demo_complaint_form_screen.dart';
import 'screens/demo_complaints_list_screen.dart';

void main() {
  runApp(const CivicComplaintApp());
}

class CivicComplaintApp extends StatelessWidget {
  const CivicComplaintApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Civic Complaint App',
      theme: ThemeData(
        primarySwatch: Colors.blue,
        useMaterial3: true,
      ),
      home: const DemoHomeScreen(), // Start with demo mode
      routes: {
        '/home': (context) => const HomeScreen(),
        '/complaint-form': (context) => const ComplaintFormScreen(),
        '/complaints-list': (context) => const ComplaintsListScreen(),
        '/demo-home': (context) => const DemoHomeScreen(),
        '/demo-complaint-form': (context) => const DemoComplaintFormScreen(),
        '/demo-complaints-list': (context) => const DemoComplaintsListScreen(),
      },
    );
  }
}
