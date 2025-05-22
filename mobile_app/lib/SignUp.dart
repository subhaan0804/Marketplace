import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:provider/provider.dart'; // Import Provider
import 'auth_service.dart'; // Import AuthService
import 'package:flutter/services.dart'; // For TextInputFormatter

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
  final TextEditingController _phoneController = TextEditingController(); // Keep for now, though not used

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
    final orange = const Color(0xFFF5A623);
    final beige = const Color(0xFFF8EBDD);

    return Scaffold(
      backgroundColor: beige,
      appBar: AppBar(
        backgroundColor: beige, // Match body
        elevation: 0, // No shadow
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: Colors.black),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: ListView(
            children: [
              RichText(
                text: TextSpan(
                  style: const TextStyle(fontSize: 26, fontWeight: FontWeight.bold),
                  children: [
                    TextSpan(text: "Create", style: TextStyle(color: orange)),
                    const TextSpan(text: " Account", style: TextStyle(color: Colors.black)),
                  ],
                ),
              ),
              const SizedBox(height: 10),
              // Display Firebase Auth Error
              if (authService.errorMessage != null)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 8.0),
                  child: Text(
                    authService.errorMessage!,
                    style: const TextStyle(color: Colors.red, fontSize: 14),
                    textAlign: TextAlign.center,
                  ),
                ),
              // Display Backend Process User Error
              if (authService.processUserError != null)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 8.0),
                  child: Text(
                    authService.processUserError!,
                    style: const TextStyle(color: Colors.red, fontSize: 14),
                    textAlign: TextAlign.center,
                  ),
                ),
              const SizedBox(height: 14),
              _buildTextField(_usernameController, "Username"),
              _buildTextField(_emailController, "Email", keyboardType: TextInputType.emailAddress),
              _buildPasswordTextField(_passwordController, "Password", _isPasswordVisible, () {
                setState(() {
                  _isPasswordVisible = !_isPasswordVisible;
                });
              }),
              _buildPasswordTextField(_confirmPasswordController, "Re-enter password", _isConfirmPasswordVisible, () {
                setState(() {
                  _isConfirmPasswordVisible = !_isConfirmPasswordVisible;
                });
              }),
              _buildPhoneTextField(), // Updated to use new method
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text("Already have an account? "),
                  GestureDetector(
                    onTap: authService.isLoading ? null : () => Navigator.pop(context), // Go back to SignInPage
                    child: Text("Sign in", style: TextStyle(color: orange)),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              // Remove the global loading indicator, it will be handled by the button itself
              // if (authService.isLoading)
              //   const Center(child: CircularProgressIndicator())
              // else
              _buildButton(
                "Continue", 
                orange, 
                Colors.white, 
                () => _signUp(context),
                isLoading: authService.isLoading // Pass loading state
              ),
              const SizedBox(height: 12),
              _buildButton(
                "Skip for now", 
                beige, 
                Colors.black, 
                authService.isLoading ? null : () { // Disable skip if main action is loading
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Skip for now clicked')),
                  );
                }
              ),
              const SizedBox(height: 24),
              const Row(
                children: [
                  Expanded(child: Divider(thickness: 1)),
                  Padding(
                    padding: EdgeInsets.symmetric(horizontal: 10),
                    child: Text("OR"),
                  ),
                  Expanded(child: Divider(thickness: 1)),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  _socialButton("asset/google-icon.svg", authService.isLoading ? null : () async {
                    await authService.signInWithGoogle();
                    // Navigation/error display handled by AuthService & main.dart Consumer
                  }),
                  SizedBox(width: 24),
                  _socialButton("asset/apple-icon.svg", authService.isLoading ? null : () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Apple Sign In Clicked')),
                    );
                  }),
                  SizedBox(width: 24),
                  _socialButton("asset/Microsoft_icon.svg.svg", authService.isLoading ? null : () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Microsoft Sign In Clicked')),
                    );
                  }),
                ],
              )
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTextField(TextEditingController controller, String hint, {bool obscure = false, TextInputType keyboardType = TextInputType.text}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextField(
        controller: controller,
        obscureText: obscure,
        keyboardType: keyboardType,
        decoration: InputDecoration(
          hintText: hint,
          border: const OutlineInputBorder(),
          isDense: true,
        ),
      ),
    );
  }

  Widget _buildPasswordTextField(TextEditingController controller, String hint, bool isVisible, VoidCallback toggleVisibility) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextField(
        controller: controller,
        obscureText: !isVisible,
        decoration: InputDecoration(
          hintText: hint,
          border: const OutlineInputBorder(),
          isDense: true,
          suffixIcon: IconButton(
            icon: Icon(
              isVisible ? Icons.visibility : Icons.visibility_off,
            ),
            onPressed: toggleVisibility,
          ),
        ),
      ),
    );
  }

  Widget _buildPhoneTextField() {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextField(
        controller: _phoneController,
        keyboardType: TextInputType.phone,
        inputFormatters: [
          FilteringTextInputFormatter.digitsOnly, // Allow only digits
          LengthLimitingTextInputFormatter(15), // Limit length (e.g., 15 for international numbers with country code)
        ],
        decoration: const InputDecoration(
          hintText: "Phone Number (Optional)",
          border: OutlineInputBorder(),
          isDense: true,
        ),
      ),
    );
  }

  Widget _buildButton(String label, Color bg, Color fg, VoidCallback? onPressed, {bool isLoading = false}) {
    return ElevatedButton(
      onPressed: isLoading ? null : onPressed, // Disable button when loading
      style: ElevatedButton.styleFrom(
        backgroundColor: bg,
        foregroundColor: fg,
        padding: const EdgeInsets.symmetric(vertical: 16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        minimumSize: const Size(double.infinity, 50), // Ensure button has a good size
      ),
      child: isLoading 
        ? const SizedBox(
            width: 24, // Consistent size for the spinner
            height: 24,
            child: CircularProgressIndicator(
              color: Colors.white, // Or choose a contrasting color to fg
              strokeWidth: 3,
            ),
          )
        : Text(label),
    );
  }

  Widget _socialButton(String iconPath, VoidCallback? onTap) {
    return InkWell(
      onTap: onTap, // Use the passed onTap callback
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.black,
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
