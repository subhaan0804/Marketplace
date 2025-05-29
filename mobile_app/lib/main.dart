import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'auth_service.dart';
import 'sign_in.dart';
import 'sign_up.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    await Firebase.initializeApp(); 
    // Firebase SDK initialized successfully
  } catch (e) {
    // Error initializing Firebase
  }

  runApp(
    ChangeNotifierProvider(
      create: (context) => AuthService(),
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Marketplace App',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFF77F00),
          primary: const Color(0xFFF77F00),
        ),
        visualDensity: VisualDensity.adaptivePlatformDensity,
      ),      home: const AuthWrapper(),
      routes: {
        '/signin': (context) => const SignInPage(),
        '/signup': (context) => const SignUpPage(),
      },
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();
    
    // Debug logging
    print('AuthWrapper rebuild - currentUser: ${authService.currentUser?.email}, isGuest: ${authService.isGuest}, canAccessApp: ${authService.canAccessApp()}, isLoading: ${authService.isLoading}');
    
    // Show loading indicator if authentication is in progress
    if (authService.isLoading) {
      return const Scaffold(
        backgroundColor: Color(0xFF003049),
        body: Center(
          child: CircularProgressIndicator(
            color: Color(0xFFF77F00),
          ),
        ),
      );
    }
    
    // Allow access if user is authenticated or in guest mode
    if (authService.canAccessApp()) {
      return const MainScreen();
    }

    return const SignInPage();
  }
}

class MainScreen extends StatelessWidget {
  const MainScreen({super.key});
  @override
  Widget build(BuildContext context) {
    print('MainScreen build() called - User should see marketplace');
    final authService = context.watch<AuthService>();
    final size = MediaQuery.of(context).size;
    final orientation = MediaQuery.of(context).orientation;
    final isLandscape = orientation == Orientation.landscape;
    
    return Scaffold(
      backgroundColor: const Color(0xFF003049),
      appBar: AppBar(
        backgroundColor: const Color(0xFF003049),
        title: const Text(
          'Marketplace',
          style: TextStyle(color: Color(0xFFEAE2B7)),
        ),
        elevation: 0,
        actions: [
          if (authService.isGuest)
            TextButton(
              onPressed: () => Navigator.of(context).pushReplacement(
                MaterialPageRoute(builder: (_) => const SignInPage()),
              ),
              child: const Text(
                'Sign In',
                style: TextStyle(color: Color(0xFFEAE2B7)),
              ),
            )
          else
            IconButton(
              icon: const Icon(Icons.logout, color: Color(0xFFEAE2B7)),
              onPressed: () async {
                await authService.signOut();
              },
            ),
        ],
      ),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.symmetric(
            horizontal: isLandscape ? size.width * 0.15 : 24.0,
            vertical: isLandscape ? 16.0 : 24.0,
          ),
          child: isLandscape
              ? Row(
                  children: [
                    // Left side - Logo and welcome text
                    Expanded(
                      flex: 1,
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          SvgPicture.asset(
                            'asset/logo-icon.svg',
                            height: 60,
                            width: 60,
                          ),
                          const SizedBox(height: 16),
                          const Text(
                            'Welcome Back,',
                            style: TextStyle(
                              color: Color(0xFFEAE2B7),
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                            textAlign: TextAlign.center,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            authService.isGuest
                                ? 'Guest User'
                                : (authService.displayName ?? 'User'),
                            style: const TextStyle(
                              color: Color(0xFFF77F00),
                              fontSize: 16,
                              fontWeight: FontWeight.w500,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ],
                      ),
                    ),
                    // Right side - Content area
                    Expanded(
                      flex: 1,
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,                        children: [
                          const Text(
                            'More Features Coming Soon!',
                            style: TextStyle(
                              color: Color(0xFFEAE2B7),
                              fontSize: 16,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ],
                      ),
                    ),
                  ],
                )
              : Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SizedBox(height: size.height * 0.02),
                    Center(
                      child: SvgPicture.asset(
                        'asset/logo-icon.svg',
                        height: size.width < 600 ? 60 : 80,
                        width: size.width < 600 ? 60 : 80,
                      ),
                    ),
                    SizedBox(height: size.height * 0.03),
                    Text(
                      'Welcome Back,',
                      style: TextStyle(
                        color: const Color(0xFFEAE2B7),
                        fontSize: size.width < 600 ? 22 : 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      authService.isGuest
                          ? 'Guest User'
                          : (authService.displayName ?? 'User'),
                      style: TextStyle(
                        color: const Color(0xFFF77F00),
                        fontSize: size.width < 600 ? 18 : 20,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    const Spacer(),                    const Center(
                      child: Text(
                        'More Features Coming Soon!',
                        style: TextStyle(
                          color: Color(0xFFEAE2B7),
                          fontSize: 16,
                        ),
                      ),
                    ),
                    SizedBox(height: size.height * 0.03),
                  ],
                ),
        ),
      ),
    );
  }
}
