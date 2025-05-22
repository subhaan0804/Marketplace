import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:firebase_core/firebase_core.dart'; // Ensure this import is present
import 'auth_service.dart';
import 'SignIn.dart';
import 'SignUp.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    // Simpler Firebase Initialization - attempting to rely on native config
    await Firebase.initializeApp(); 
    print("Firebase SDK initialized (attempting simpler method)."); 
  } catch (e) {
    print('Error initializing Firebase: $e');
    // In a production app, you might want to show an error UI to the user here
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
          seedColor: const Color(0xFFFFA800),
          primary: const Color(0xFFFFA800),
        ),
        visualDensity: VisualDensity.adaptivePlatformDensity,
      ),
      home: const AuthWrapper(),
      routes: {
        '/signin': (context) => const SignInPage(),
        '/signup': (context) => const SignUpPage(),
        // Define other routes as needed
      },
    );
  }
}

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = Provider.of<AuthService>(context);

    // Listen to auth state and navigate accordingly
    if (authService.isLoading && authService.currentUser == null) {
      // Show a loading indicator while checking auth state for the first time
      // or during sign-in/sign-up process before currentUser is set.
      return const Scaffold(
        body: Center(
          child: CircularProgressIndicator(),
        ),
      );
    } else if (authService.currentUser != null) {
      // If user is logged in (currentUser is not null)
      // Navigate to your main app page (e.g., HomePage)
      // For now, let's assume a simple HomePage placeholder
      return const MyHomePage(); // Replace with your actual home page
    } else {
      // If user is not logged in
      return const SignInPage();
    }
  }
}

// Placeholder for your main application screen after login
class MyHomePage extends StatelessWidget {
  const MyHomePage({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = Provider.of<AuthService>(context, listen: false);
    return Scaffold(
      appBar: AppBar(
        title: const Text('Marketplace Home'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await authService.signOut();
              // AuthWrapper will handle navigation back to SignInPage
            },
          ),
        ],
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: <Widget>[
            Text(
              'Welcome ${authService.currentUser?.displayName ?? authService.currentUser?.email ?? 'User'}',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 20),
            if (authService.processUserError != null)
              Padding(
                padding: const EdgeInsets.all(8.0),
                child: Text(
                  'Backend Error: ${authService.processUserError}',
                  style: const TextStyle(color: Colors.red),
                  textAlign: TextAlign.center,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
