import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'auth_service.dart';
import 'sign_up.dart';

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
  }  Future<void> _signIn(BuildContext context) async {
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
      builder: (context) => AlertDialog(        title: const Text(
          'Reset Password',
          style: TextStyle(color: Color(0xFFF77F00)),
        ),
        backgroundColor: const Color(0xFF003049),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: emailController,
              decoration: const InputDecoration(
                labelText: 'Email',
                labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
                enabledBorder: UnderlineInputBorder(
                  borderSide: BorderSide(color: Color(0xFFEAE2B7)),
                ),
                focusedBorder: UnderlineInputBorder(
                  borderSide: BorderSide(color: Color(0xFFF77F00)),
                ),
              ),
              style: const TextStyle(color: Color(0xFFEAE2B7)),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text(
              'Cancel',
              style: TextStyle(color: Color(0xFFF77F00)),
            ),
          ),          TextButton(            onPressed: () async {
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
            child: const Text(
              'Reset',
              style: TextStyle(color: Color(0xFFF77F00)),
            ),
          ),
        ],
      ),
    );
  }
  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();
    final size = MediaQuery.of(context).size;
    final orientation = MediaQuery.of(context).orientation;
    final isLandscape = orientation == Orientation.landscape;
    final logoSize = isLandscape ? 60.0 : (size.width < 600 ? 70.0 : 80.0);

    return Scaffold(
      backgroundColor: const Color(0xFF003049),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: EdgeInsets.symmetric(
            horizontal: isLandscape ? size.width * 0.15 : 24,
            vertical: isLandscape ? 16 : 24,
          ),
          child: isLandscape
              ? Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Left side - Logo and branding
                    Expanded(
                      flex: 1,
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          SizedBox(height: size.height * 0.1),
                          SvgPicture.asset(
                            'asset/logo-icon.svg',
                            height: logoSize,
                            width: logoSize,
                          ),
                          const SizedBox(height: 16),
                          const Text(
                            'Welcome back!',
                            style: TextStyle(
                              color: Color(0xFFEAE2B7),
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 32),
                    // Right side - Form
                    Expanded(
                      flex: 1,
                      child: _buildSignInForm(authService, size, isLandscape),
                    ),
                  ],
                )
              : Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    SizedBox(height: size.height * 0.05),
                    // Logo
                    Center(
                      child: SvgPicture.asset(
                        'asset/logo-icon.svg',
                        height: logoSize,
                        width: logoSize,
                      ),
                    ),
                    SizedBox(height: size.height * 0.04),
                    _buildSignInForm(authService, size, isLandscape),
                  ],
                ),
        ),
      ),
    );
  }  Widget _buildSignInForm(AuthService authService, Size size, bool isLandscape) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        TextField(
          controller: _emailController,
          style: const TextStyle(color: Color(0xFFEAE2B7)),
          decoration: const InputDecoration(
            labelText: 'Email',
            labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
            enabledBorder: UnderlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFEAE2B7)),
            ),
            focusedBorder: UnderlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFF77F00)),
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 12 : 16),
        TextField(
          controller: _passwordController,
          style: const TextStyle(color: Color(0xFFEAE2B7)),
          obscureText: !_isPasswordVisible,
          decoration: InputDecoration(
            labelText: 'Password',
            labelStyle: const TextStyle(color: Color(0xFFEAE2B7)),
            enabledBorder: const UnderlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFEAE2B7)),
            ),
            focusedBorder: const UnderlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFF77F00)),
            ),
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
        const SizedBox(height: 8),
        Align(
          alignment: Alignment.centerRight,
          child: TextButton(
            onPressed: () => _showForgotPasswordDialog(context),
            child: const Text(
              "Forgot Password?",
              style: TextStyle(color: Color(0xFFF77F00)),
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 16 : 24),
        ElevatedButton(
          onPressed: authService.isLoading ? null : () => _signIn(context),
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFFF77F00),
            padding: EdgeInsets.symmetric(vertical: isLandscape ? 12 : 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            minimumSize: Size(double.infinity, isLandscape ? 45 : 50),
          ),
          child: Text(
            authService.isLoading ? "Signing In..." : "Sign In",
            style: TextStyle(
              color: const Color(0xFFEAE2B7),
              fontSize: isLandscape ? 14 : 16,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 8 : 12),
        ElevatedButton(
          onPressed: authService.isLoading ? null : () => _signInWithGoogle(context),
          style: ElevatedButton.styleFrom(
            backgroundColor: Colors.white,
            padding: EdgeInsets.symmetric(vertical: isLandscape ? 12 : 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            minimumSize: Size(double.infinity, isLandscape ? 45 : 50),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              SvgPicture.asset(
                'asset/google-icon.svg',
                height: isLandscape ? 20 : 24,
                width: isLandscape ? 20 : 24,
              ),
              SizedBox(width: isLandscape ? 8 : 12),
              Text(
                authService.isLoading ? "Signing In..." : "Sign In With Google",
                style: TextStyle(
                  color: Colors.black87,
                  fontSize: isLandscape ? 14 : 16,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
        ),
        SizedBox(height: isLandscape ? 12 : 16),
        TextButton(
          onPressed: authService.isLoading
              ? null
              : () {
                  final authService =
                      Provider.of<AuthService>(context, listen: false);
                  authService.continueAsGuest();
                  // Navigate back to AuthWrapper which will show MainScreen for guest
                  Navigator.of(context).pushNamedAndRemoveUntil('/', (route) => false);
                },
          style: TextButton.styleFrom(
            padding: EdgeInsets.symmetric(vertical: isLandscape ? 12 : 16),
          ),
          child: Text(
            "Skip For Now",
            style: TextStyle(
              color: const Color(0xFFEAE2B7),
              fontSize: isLandscape ? 14 : 16,
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 12 : 16),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              "Don't Have an Account? ",
              style: TextStyle(
                color: const Color(0xFFEAE2B7),
                fontSize: isLandscape ? 12 : 14,
              ),
            ),
            TextButton(
              onPressed: authService.isLoading ? null : () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const SignUpPage()),
              ),
              child: Text(
                "Create Account",
                style: TextStyle(
                  color: const Color(0xFFF77F00),
                  fontSize: isLandscape ? 12 : 14,
                ),
              ),
            ),
          ],
        ),      ],
    );
  }
}
