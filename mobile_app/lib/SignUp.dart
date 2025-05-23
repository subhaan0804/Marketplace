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
    // final String phone = _phoneController.text.trim(); // Kept for now, though unused

    // ---- REMOVE DEBUG PRINTS ----
    // print("Attempting sign-up:");
    // print("Username (trimmed): '$username'");
    // print("Email (trimmed): '$email'");
    // print("Password input (raw): '${_passwordController.text}'");
    // print("Confirm Password input (raw): '${_confirmPasswordController.text}'");
    // print("Password (trimmed): '$password' (length: ${password.length})");
    // print("Confirm Password (trimmed): '$confirmPassword' (length: ${confirmPassword.length})");
    // ---- END REMOVE DEBUG PRINTS ----

    // Basic validation
    if (username.isEmpty || email.isEmpty || password.isEmpty || confirmPassword.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Please fill in all required fields (Username, Email, Password, Confirm Password).")),
      );
      return;
    }

    if (password != confirmPassword) {
      // print("Validation failed: Passwords do not match."); // Can remove this specific print too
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
    }

    await authService.signUpWithEmailAndPassword(email, password, displayName: username);

    // Check if sign-up was successful and then pop the page
    // The Consumer<AuthService> in main.dart will handle navigation to MyHomePage
    if (mounted && authService.currentUser != null && authService.errorMessage == null && authService.processUserError == null) {
      // Check if the current route is SignUpPage before popping
      // This is a safeguard, though typically it will be.
      if (ModalRoute.of(context)?.settings.name != '/signup' && Navigator.canPop(context)) {
         // If we are not on signup page but can pop, means we might be on a different page
         // that was pushed after signup (less likely here but good for robustness)
         // or we are on the root page after a redirect (also less likely here).
         // For now, the primary goal is to pop if we are on SignUpPage.
      }
      // Pop the SignUpPage to allow main.dart's Consumer to show MyHomePage
      // Ensure we are still on a page that can be popped.
      if (Navigator.canPop(context)) {
        Navigator.of(context).pop();
      }
    }
    // Error display is handled by the widget's build method using Consumer/watch
    // No explicit navigation to SignInPage on error here, as user stays on SignUpPage to see the error.
  }

  // _showError is not strictly needed if errors are displayed via Consumer

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();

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
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: SvgPicture.asset(
                'asset/logo-icon.svg',
                height: 100,
                width: 100,
              ),
            ),
            const SizedBox(height: 24),
            if (authService.errorMessage != null)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 8.0),
                child: Text(
                  authService.errorMessage!,
                  style: const TextStyle(color: Colors.red),
                  textAlign: TextAlign.center,
                ),
              ),
            if (authService.processUserError != null)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 8.0),
                child: Text(
                  authService.processUserError!,
                  style: const TextStyle(color: Colors.red),
                  textAlign: TextAlign.center,
                ),
              ),
            const SizedBox(height: 14),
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
            const SizedBox(height: 16),
            TextField(
              controller: _emailController,
              style: const TextStyle(color: Color(0xFFEAE2B7)),
              keyboardType: TextInputType.emailAddress,
              decoration: const InputDecoration(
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
            const SizedBox(height: 16),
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
                  onPressed: () {
                    setState(() {
                      _isPasswordVisible = !_isPasswordVisible;
                    });
                  },
                ),
              ),
            ),
            const SizedBox(height: 16),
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
                  onPressed: () {
                    setState(() {
                      _isConfirmPasswordVisible = !_isConfirmPasswordVisible;
                    });
                  },
                ),
              ),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _phoneController,
              style: const TextStyle(color: Color(0xFFEAE2B7)),
              keyboardType: TextInputType.phone,
              inputFormatters: [
                FilteringTextInputFormatter.digitsOnly,
                LengthLimitingTextInputFormatter(15),
              ],
              decoration: const InputDecoration(
                labelText: 'Phone Number (Optional)',
                labelStyle: TextStyle(color: Color(0xFFEAE2B7)),
                enabledBorder: OutlineInputBorder(
                  borderSide: BorderSide(color: Color(0xFFEAE2B7)),
                ),
                focusedBorder: OutlineInputBorder(
                  borderSide: BorderSide(color: Color(0xFFF77F00)),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Text(
                  "Already have an account? ",
                  style: TextStyle(color: Color(0xFFEAE2B7)),
                ),
                GestureDetector(
                  onTap: authService.isLoading ? null : () => Navigator.pop(context),
                  child: const Text(
                    "Sign in",
                    style: TextStyle(
                      color: Color(0xFFF77F00),
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: authService.isLoading ? null : () => _signUp(context),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFF77F00),
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                minimumSize: const Size(double.infinity, 50),
              ),
              child: Text(
                authService.isLoading ? "Signing up..." : "Sign Up",
                style: const TextStyle(
                  color: Color(0xFFEAE2B7),
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            const SizedBox(height: 12),
            ElevatedButton(
              onPressed: authService.isLoading ? null : () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Skip for now clicked')),
                );
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.transparent,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(8),
                  side: const BorderSide(color: Color(0xFFEAE2B7)),
                ),
              ),
              child: const Text(
                "Skip for now",
                style: TextStyle(color: Color(0xFFEAE2B7)),
              ),
            ),
            const SizedBox(height: 24),
            const Row(
              children: [
                Expanded(child: Divider(color: Color(0xFFEAE2B7))),
                Padding(
                  padding: EdgeInsets.symmetric(horizontal: 8),
                  child: Text(
                    "OR",
                    style: TextStyle(color: Color(0xFFEAE2B7)),
                  ),
                ),
                Expanded(child: Divider(color: Color(0xFFEAE2B7))),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                _buildSocialButton(
                  'asset/google-icon.svg',
                  () async {
                    if (!authService.isLoading) {
                      await authService.signInWithGoogle();
                    }
                  },
                ),
                const SizedBox(width: 24),
                _buildSocialButton(
                  'asset/apple-icon.svg',
                  authService.isLoading ? null : () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Apple Sign In Clicked')),
                    );
                  },
                ),
                const SizedBox(width: 24),
                _buildSocialButton(
                  'asset/Microsoft_icon.svg.svg',
                  authService.isLoading ? null : () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Microsoft Sign In Clicked')),
                    );
                  },
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSocialButton(String iconPath, VoidCallback? onTap) {
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: const Color(0xFFF77F00),
          borderRadius: BorderRadius.circular(8),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.1),
              blurRadius: 4,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: SvgPicture.asset(
          iconPath,
          width: 24,
          height: 24,
        ),
      ),
    );
  }
}
