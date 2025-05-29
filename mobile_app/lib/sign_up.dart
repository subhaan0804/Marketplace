import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:provider/provider.dart';
import 'auth_service.dart';
import 'package:flutter/services.dart';

class SignUpPage extends StatefulWidget {
  const SignUpPage({super.key});

  @override
  State<SignUpPage> createState() => _SignUpPageState();
}

class _SignUpPageState extends State<SignUpPage> {
  final TextEditingController _usernameController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  final TextEditingController _confirmPasswordController = TextEditingController();
  final TextEditingController _phoneController = TextEditingController();

  bool _isPasswordVisible = false;
  bool _isConfirmPasswordVisible = false;

  @override
  void dispose() {
    _usernameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _signUp(BuildContext context) async {
    final authService = Provider.of<AuthService>(context, listen: false);
    final String username = _usernameController.text.trim();
    final String email = _emailController.text.trim();
    final String password = _passwordController.text.trim();
    final String confirmPassword = _confirmPasswordController.text.trim();
    final String phone = _phoneController.text.trim();    // Basic validation
    if (username.isEmpty || email.isEmpty || password.isEmpty || confirmPassword.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Please fill in all required fields (Username, Email, Password, Confirm Password).")),
      );
      return;
    }

    if (password != confirmPassword) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Passwords do not match.")),
      );
      return;
    }
    
    if (password.length < 6) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Password must be at least 6 characters long.")),
      );
      return;
    }    try {
      await authService.signUpWithEmailAndPassword(email, password, username, phone: phone);
      // Navigate to home route to let AuthWrapper handle the authenticated state
      // Don't check currentUser here as it may still be null due to async auth state changes
      if (mounted) {
        Navigator.of(context).pushNamedAndRemoveUntil('/', (route) => false);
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
  }  Future<void> _signInWithGoogle(BuildContext context) async {
    final authService = Provider.of<AuthService>(context, listen: false);
    try {
      await authService.signInWithGoogle();
      // Add a small delay to ensure auth state change processes
      await Future.delayed(const Duration(milliseconds: 100));
      // Navigate to home route to let AuthWrapper handle the authenticated state
      if (mounted) {
        Navigator.of(context).pushNamedAndRemoveUntil('/', (route) => false);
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

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();
    final size = MediaQuery.of(context).size;
    final orientation = MediaQuery.of(context).orientation;
    final isLandscape = orientation == Orientation.landscape;
    final logoSize = isLandscape ? 60.0 : (size.width < 600 ? 70.0 : 80.0);

    return Scaffold(
      backgroundColor: const Color(0xFF003049),
      appBar: AppBar(
        backgroundColor: const Color(0xFF003049),
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Color(0xFFEAE2B7)),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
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
                            'You Found us!',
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
                      child: _buildSignUpForm(authService, size, isLandscape),
                    ),
                  ],
                )
              : Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: SvgPicture.asset(
                        'asset/logo-icon.svg',
                        height: logoSize,
                        width: logoSize,
                      ),
                    ),
                    SizedBox(height: size.height * 0.02),
                    _buildSignUpForm(authService, size, isLandscape),
                  ],
                ),
        ),
      ),
    );
  }
  Widget _buildSignUpForm(AuthService authService, Size size, bool isLandscape) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(height: isLandscape ? 8 : 14),
        TextField(
          controller: _usernameController,
          style: const TextStyle(color: Color(0xFFEAE2B7)),
          decoration: const InputDecoration(
            labelText: 'Username',
            labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
            enabledBorder: OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFEAE2B7)),
            ),
            focusedBorder: OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFF77F00)),
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 12 : 16),
        TextField(
          controller: _emailController,
          style: const TextStyle(color: Color(0xFFEAE2B7)),
          keyboardType: TextInputType.emailAddress,          decoration: const InputDecoration(
            labelText: 'Email',
            labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
            enabledBorder: OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFEAE2B7)),
            ),
            focusedBorder: OutlineInputBorder(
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
            enabledBorder: const OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFEAE2B7)),
            ),
            focusedBorder: const OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFF77F00)),
            ),
            suffixIcon: IconButton(
              icon: Icon(
                _isPasswordVisible ? Icons.visibility : Icons.visibility_off,
                color: const Color(0xFFEAE2B7),
              ),
              onPressed: () {                setState(() {
                  _isPasswordVisible = !_isPasswordVisible;
                });
              },
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 12 : 16),
        TextField(
          controller: _confirmPasswordController,
          style: const TextStyle(color: Color(0xFFEAE2B7)),
          obscureText: !_isConfirmPasswordVisible,
          decoration: InputDecoration(
            labelText: 'Confirm Password',
            labelStyle: const TextStyle(color: Color(0xFFEAE2B7)),
            enabledBorder: const OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFEAE2B7)),
            ),
            focusedBorder: const OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFF77F00)),
            ),
            suffixIcon: IconButton(
              icon: Icon(
                _isConfirmPasswordVisible ? Icons.visibility : Icons.visibility_off,
                color: const Color(0xFFEAE2B7),
              ),
              onPressed: () {                setState(() {
                  _isConfirmPasswordVisible = !_isConfirmPasswordVisible;
                });
              },
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 12 : 16),
        TextField(
          controller: _phoneController,
          style: const TextStyle(color: Color(0xFFEAE2B7)),
          keyboardType: TextInputType.phone,
          inputFormatters: [
            FilteringTextInputFormatter.digitsOnly,
            LengthLimitingTextInputFormatter(10),
          ],
          decoration: const InputDecoration(
            labelText: 'Phone Number (Optional)',
            labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
            enabledBorder: OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFEAE2B7)),
            ),            focusedBorder: OutlineInputBorder(
              borderSide: BorderSide(color: Color(0xFFF77F00)),
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 16 : 24),
        ElevatedButton(
          onPressed: authService.isLoading ? null : () => _signUp(context),
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFFF77F00),
            padding: EdgeInsets.symmetric(vertical: isLandscape ? 12 : 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            minimumSize: Size(double.infinity, isLandscape ? 45 : 50),
          ),
          child: Text(
            authService.isLoading ? "Signing Up..." : "Sign Up",
            style: TextStyle(
              color: const Color(0xFFEAE2B7),
              fontSize: isLandscape ? 14 : 16,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
        SizedBox(height: isLandscape ? 12 : 16),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              "Or Continue With",
              style: TextStyle(
                color: const Color(0xFFEAE2B7),
                fontSize: isLandscape ? 12 : 14,
              ),
            ),
          ],
        ),
        SizedBox(height: isLandscape ? 12 : 16),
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
                authService.isLoading ? "Signing In..." : "Sign Up With Google",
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
              "Already Have an Account? ",
              style: TextStyle(
                color: const Color(0xFFEAE2B7),
                fontSize: isLandscape ? 12 : 14,
              ),
            ),
            TextButton(
              onPressed: authService.isLoading ? null : () => Navigator.pop(context),
              style: TextButton.styleFrom(
                padding: const EdgeInsets.symmetric(horizontal: 8),
              ),
              child: Text(
                "Sign In",
                style: TextStyle(
                  color: const Color(0xFFF77F00),
                  fontWeight: FontWeight.bold,
                  fontSize: isLandscape ? 12 : 14,
                ),
              ),
            ),
          ],
        ),
        SizedBox(height: isLandscape ? 16 : 24),
      ],
    );
  }
}
