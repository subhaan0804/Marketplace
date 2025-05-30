import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'auth_service.dart';
import 'sign_up.dart';
import 'home_page.dart'; // Import the homepage

class SignInPage extends StatefulWidget {
  const SignInPage({super.key});

  @override
  State<SignInPage> createState() => _SignInPageState();
}

class _SignInPageState extends State<SignInPage> {
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  bool _isPasswordVisible = false;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _signIn(BuildContext context) async {
    final String email = _emailController.text.trim();
    final String password = _passwordController.text.trim();
    final authService = Provider.of<AuthService>(context, listen: false);

    if (email.isEmpty || password.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please fill in all fields')),
      );
      return;
    }

    try {
      await authService.signInWithEmailAndPassword(email, password);
      
      // Check if sign-in was successful and redirect to homepage
      if (authService.currentUser != null && context.mounted) {
        // Navigate to HomePage and clear the navigation stack
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (context) => const HomePage()),
          (route) => false,
        );
      }
    } catch (e) {
      // Error is handled in AuthService and displayed via errorMessage getter
      // Show the error message to the user
      if (authService.errorMessage != null && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(authService.errorMessage!),
            backgroundColor: Colors.red,
            duration: const Duration(seconds: 4),
          ),
        );
      }
    }
  }

  Future<void> _signInWithGoogle(BuildContext context) async {
    final authService = Provider.of<AuthService>(context, listen: false);
    try {
      await authService.signInWithGoogle();
      
      // Check if Google sign-in was successful and redirect to homepage
      if (authService.currentUser != null && context.mounted) {
        // Navigate to HomePage and clear the navigation stack
        Navigator.of(context).pushAndRemoveUntil(
          MaterialPageRoute(builder: (context) => const HomePage()),
          (route) => false,
        );
      }
    } catch (e) {
      // Error is handled in AuthService
      if (authService.errorMessage != null && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(authService.errorMessage!),
            backgroundColor: Colors.red,
            duration: const Duration(seconds: 4),
          ),
        );
      }
    }
  }

  void _showForgotPasswordDialog(BuildContext context) {
    final authService = Provider.of<AuthService>(context, listen: false);
    final TextEditingController emailController = TextEditingController();

    showDialog(
      context: context,
      builder: (context) => Dialog(
        backgroundColor: const Color(0xFF00395F),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        child: Padding(
          padding: const EdgeInsets.all(20.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text(
                'Forgot Password',
                style: TextStyle(
                  color: Color(0xFFEAE2B7),
                  fontSize: 24,
                  fontWeight: FontWeight.bold,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              const Text(
                'Enter your email address below to receive a password reset link.',
                style: TextStyle(color: Color(0xFFEAE2B7), fontSize: 16),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 20),
              Container(
                decoration: BoxDecoration(
                  border: Border.all(color: const Color(0xFFEAE2B7)),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: TextField(
                  controller: emailController,
                  decoration: const InputDecoration(
                    labelText: 'Email',
                    labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
                    border: InputBorder.none,
                    contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  ),
                  style: const TextStyle(color: Color(0xFFEAE2B7)),
                ),
              ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text(
                      'Cancel',
                      style: TextStyle(color: Color(0xFFEAE2B7), fontSize: 16),
                    ),
                  ),
                  ElevatedButton(
                    onPressed: () async {
                      final email = emailController.text.trim();
                      if (email.isNotEmpty) {
                        await authService.sendPasswordResetEmail(email);
                        if (context.mounted) {
                          Navigator.pop(context);
                          // Show success or error message
                          if (authService.resetPasswordMessage != null) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(authService.resetPasswordMessage!),
                                backgroundColor: Colors.green,
                                duration: const Duration(seconds: 4),
                              ),
                            );
                          } else if (authService.errorMessage != null) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(
                                content: Text(authService.errorMessage!),
                                backgroundColor: Colors.red,
                                duration: const Duration(seconds: 4),
                              ),
                            );
                          }
                        }
                      } else {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Please enter your email address'),
                            backgroundColor: Colors.red,
                            duration: Duration(seconds: 3),
                          ),
                        );
                      }
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFFF8000),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(8),
                      ),
                      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                    ),
                    child: const Text(
                      'Send Reset Link',
                      style: TextStyle(color: Colors.white, fontSize: 16),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();
    final size = MediaQuery.of(context).size;
    final orientation = MediaQuery.of(context).orientation;
    final isLandscape = orientation == Orientation.landscape;

    return Scaffold(
      backgroundColor: const Color(0xFF002642), // Dark blue from design
      appBar: AppBar(
        backgroundColor: const Color(0xFF002642),
        elevation: 0,
        title: const Text(
          'Sign In',
          style: TextStyle(
            color: Color(0xFFEAE2B7),
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.symmetric(
            horizontal: isLandscape ? size.width * 0.15 : 24,
            vertical: isLandscape ? 16 : 24,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              SizedBox(height: size.height * 0.02),
              // Logo - kept only on sign-in page as main identifier
              Center(
                child: SvgPicture.asset(
                  'asset/logo-icon.svg',
                  height: 100,
                  width: 100,
                ),
              ),
              SizedBox(height: size.height * 0.06),
              // Email field
              Container(
                decoration: BoxDecoration(
                  border: Border.all(color: const Color(0xFFEAE2B7)),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: TextField(
                  controller: _emailController,
                  style: const TextStyle(color: Color(0xFFEAE2B7)),
                  decoration: const InputDecoration(
                    labelText: 'Email',
                    labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
                    border: InputBorder.none,
                    contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              // Password field with custom border
              Container(
                decoration: BoxDecoration(
                  border: Border.all(color: const Color(0xFFFF8000)),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: TextField(
                  controller: _passwordController,
                  style: const TextStyle(color: Color(0xFFEAE2B7)),
                  obscureText: !_isPasswordVisible,
                  decoration: InputDecoration(
                    labelText: 'Password',
                    labelStyle: const TextStyle(color: Color(0xFFEAE2B7)),
                    border: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    suffixIcon: IconButton(
                      icon: Icon(
                        _isPasswordVisible ? Icons.visibility_off : Icons.visibility,
                        color: const Color(0xFFEAE2B7),
                      ),
                      onPressed: () {
                        setState(() {
                          _isPasswordVisible = !_isPasswordVisible;
                        });
                      },
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 8),
              // Forgot password link
              Align(
                alignment: Alignment.centerRight,
                child: TextButton(
                  onPressed: () => _showForgotPasswordDialog(context),
                  child: const Text(
                    "Forgot Password?",
                    style: TextStyle(color: Color(0xFFFF8000), fontSize: 16),
                  ),
                ),
              ),
              // Don't have an account text
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text(
                    "Don't have an account? ",
                    style: TextStyle(
                      color: Color(0xFFEAE2B7),
                      fontSize: 16,
                    ),
                  ),
                  TextButton(
                    onPressed: authService.isLoading ? null : () => Navigator.push(
                      context,
                      MaterialPageRoute(builder: (_) => const SignUpPage()),
                    ),
                    child: const Text(
                      "create account",
                      style: TextStyle(
                        color: Color(0xFFFF8000),
                        fontSize: 16,
                      ),
                    ),
                  ),
                ],
              ),
              SizedBox(height: isLandscape ? 16 : 24),
              // Sign in button
              ElevatedButton(
                onPressed: authService.isLoading ? null : () => _signIn(context),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFFF8000),
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  minimumSize: const Size(double.infinity, 50),
                ),
                child: Text(
                  authService.isLoading ? "Signing In..." : "Sign In",
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              SizedBox(height: isLandscape ? 12 : 16),
              // Skip for now button - Updated to navigate directly to HomePage
              ElevatedButton(
                onPressed: authService.isLoading
                    ? null
                    : () {
                        final authService =
                            Provider.of<AuthService>(context, listen: false);
                        authService.continueAsGuest();
                        // Navigate directly to HomePage and clear navigation stack
                        Navigator.of(context).pushAndRemoveUntil(
                          MaterialPageRoute(builder: (context) => const HomePage()),
                          (route) => false,
                        );
                      },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.transparent,
                  side: const BorderSide(color: Color(0xFFEAE2B7)),
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                  minimumSize: const Size(double.infinity, 50),
                ),
                child: const Text(
                  "Skip for now",
                  style: TextStyle(
                    color: Color(0xFFEAE2B7),
                    fontSize: 18,
                  ),
                ),
              ),
              SizedBox(height: isLandscape ? 16 : 24),
              // OR divider
              const Row(
                children: [
                  Expanded(
                    child: Divider(color: Color(0xFFEAE2B7), thickness: 1),
                  ),
                  Padding(
                    padding: EdgeInsets.symmetric(horizontal: 16),
                    child: Text(
                      "OR",
                      style: TextStyle(color: Color(0xFFEAE2B7), fontSize: 16),
                    ),
                  ),
                  Expanded(
                    child: Divider(color: Color(0xFFEAE2B7), thickness: 1),
                  ),
                ],
              ),
              SizedBox(height: isLandscape ? 16 : 24),
              // Google sign-in button only
              Center(
                child: Container(
                  width: 60,
                  height: 60,
                  decoration: BoxDecoration(
                    color: const Color(0xFFFF8000),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: IconButton(
                    onPressed: authService.isLoading ? null : () => _signInWithGoogle(context),
                    icon: SvgPicture.asset(
                      'asset/google-icon.svg',
                      width: 30,
                      height: 30,
                    ),
                  ),
                ),
              ),
              SizedBox(height: isLandscape ? 24 : 32),
            ],
          ),
        ),
      ),
    );
  }
}