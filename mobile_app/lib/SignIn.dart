import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:provider/provider.dart'; // Import Provider
import 'auth_service.dart'; // Import AuthService
import 'SignUp.dart';

class SignInPage extends StatefulWidget {
  const SignInPage({super.key});

  @override
  State<SignInPage> createState() => _SignInPageState();
}

class _SignInPageState extends State<SignInPage> {
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  bool _isPasswordVisible = false; // State for password visibility

  Future<void> _signIn(BuildContext context) async {
    final authService = Provider.of<AuthService>(context, listen: false);
    final email = _emailController.text.trim();
    final password = _passwordController.text.trim();

    if (email.isEmpty || password.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Please enter both email and password.")),
      );
      return;
    }

    await authService.signInWithEmailAndPassword(email, password);
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authService = context.watch<AuthService>();

    return Scaffold(
      backgroundColor: const Color(0xFFF8EBDD),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 80),
            const Text("Sign In", style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
            const SizedBox(height: 10),
            if (authService.errorMessage != null)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 8.0),
                child: Text(
                  authService.errorMessage!,
                  style: const TextStyle(color: Colors.red, fontSize: 14),
                  textAlign: TextAlign.center,
                ),
              ),
            if (authService.processUserError != null)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 8.0),
                child: Text(
                  authService.processUserError!,
                  style: const TextStyle(color: Colors.red, fontSize: 14),
                  textAlign: TextAlign.center,
                ),
              ),
            const SizedBox(height: 20),
            _buildTextField(_emailController, "Email"),
            const SizedBox(height: 16),
            _buildPasswordTextField(), // Updated to use new method
            const SizedBox(height: 10),
            // Forgot Password Button
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(
                onPressed: () => _showForgotPasswordDialog(context),
                child: const Text(
                  "Forgot Password?",
                  style: TextStyle(color: Color(0xFFFFA800)),
                ),
              ),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Text("Don't have an account?"),
                TextButton(
                  onPressed: authService.isLoading ? null : () => Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => const SignUpPage()),
                  ),
                  child: const Text("create account", style: TextStyle(color: Color(0xFFFFA800))),
                ),
              ],
            ),
            const SizedBox(height: 10),
            // Remove the global loading indicator, it will be handled by the button itself
            // if (authService.isLoading)
            //  const Center(child: CircularProgressIndicator())
            // else
            _buildSignInButton(
              context, 
              authService, 
              isLoading: authService.isLoading // Pass loading state
            ),
            const SizedBox(height: 12),
            ElevatedButton(
              onPressed: authService.isLoading ? null : () {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Skip for now clicked')),
                );
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFFF3E2B2),
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              ),
              child: const Text("Skip for now", style: TextStyle(color: Colors.black)),
            ),
            const SizedBox(height: 24),
            const Row(
              children: [
                Expanded(child: Divider()),
                Padding(
                  padding: EdgeInsets.symmetric(horizontal: 8),
                  child: Text("OR"),
                ),
                Expanded(child: Divider()),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                InkWell(
                  onTap: authService.isLoading ? null : () async {
                    await authService.signInWithGoogle();
                  },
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
                      'asset/google-icon.svg',
                      width: 24,
                      height: 24,
                    ),
                  ),
                ),
                const SizedBox(width: 24),
                InkWell(
                  onTap: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Apple Sign In Clicked')),
                    );
                  },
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
                      'asset/apple-icon.svg',
                      width: 24,
                      height: 24,
                    ),
                  ),
                ),
                const SizedBox(width: 24),
                InkWell(
                  onTap: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Microsoft Sign In Clicked')),
                    );
                  },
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
                      'asset/Microsoft_icon.svg.svg',
                      width: 24,
                      height: 24,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTextField(TextEditingController controller, String label,
      {bool isPassword = false}) {
    return TextField(
      controller: controller,
      obscureText: isPassword,
      decoration: InputDecoration(
        labelText: label,
        hintText: label == "Password" ? "At least 6 characters" : null,
        border: const OutlineInputBorder(),
      ),
    );
  }

  Widget _buildPasswordTextField() {
    return TextField(
      controller: _passwordController,
      obscureText: !_isPasswordVisible, // Controlled by state
      decoration: InputDecoration(
        labelText: "Password",
        hintText: "At least 6 characters",
        border: const OutlineInputBorder(),
        suffixIcon: IconButton(
          icon: Icon(
            _isPasswordVisible ? Icons.visibility : Icons.visibility_off,
          ),
          onPressed: () {
            setState(() {
              _isPasswordVisible = !_isPasswordVisible;
            });
          },
        ),
      ),
    );
  }

  void _showForgotPasswordDialog(BuildContext context) {
    final TextEditingController emailController = TextEditingController();
    final authService = Provider.of<AuthService>(context, listen: false);

    authService.clearResetPasswordMessage();

    showDialog(
      context: context,
      builder: (BuildContext dialogContext) {
        return AlertDialog(
          title: const Text("Forgot Password"),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text("Enter your email address below to receive a password reset link."),
              const SizedBox(height: 16),
              TextField(
                controller: emailController,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  labelText: "Email",
                  border: OutlineInputBorder(),
                ),
              ),
            ],
          ),
          actions: <Widget>[
            TextButton(
              child: const Text("Cancel"),
              onPressed: () {
                Navigator.of(dialogContext).pop();
              },
            ),
            ElevatedButton(
              child: const Text("Send Reset Link"),
              onPressed: () async {
                final email = emailController.text.trim();
                if (email.isNotEmpty) {
                  final String? message = await authService.sendPasswordResetEmail(email);
                  // Log the message received from the service
                  print("[SignInPage] Forgot Password: Message from authService: '$message'");

                  // Pop the dialog first
                  Navigator.of(dialogContext).pop();

                  // Check mounted status immediately after pop
                  print("[SignInPage] Forgot Password: Dialog popped. Mounted status: $mounted");

                  // Use the local context for ScaffoldMessenger
                  if (mounted) {
                    WidgetsBinding.instance.addPostFrameCallback((_) {
                      print("[SignInPage] Forgot Password: Post-frame callback. Mounted status: $mounted. Attempting to show SnackBar.");
                      if (mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text(message ?? "Processing..."),
                            duration: const Duration(seconds: 4), // Increased duration
                          ),
                        );
                      } else {
                        print("[SignInPage] Forgot Password: Not mounted in post-frame callback. SnackBar not shown.");
                      }
                    });
                  } else {
                    print("[SignInPage] Forgot Password: Not mounted after dialog pop. SnackBar not shown.");
                  }
                } else {
                  // Keep this SnackBar for empty email as is, or also use postFrameCallback if needed
                  if (mounted) {
                     WidgetsBinding.instance.addPostFrameCallback((_) {
                        if (mounted) {
                            ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(content: Text("Please enter your email address.")),
                            );
                        }
                     });
                  }
                }
              },
            ),
          ],
        );
      },
    );
  }

  // It's better to make this a standalone function or a method in the class 
  // if it needs access to class members not passed directly (like _signIn).
  // For this case, making it a method that takes authService and isLoading is fine.
  Widget _buildSignInButton(BuildContext context, AuthService authService, {bool isLoading = false}) {
    return ElevatedButton(
      onPressed: isLoading ? null : () => _signIn(context), // Disable button when loading
      style: ElevatedButton.styleFrom(
        backgroundColor: const Color(0xFFFFA800),
        padding: const EdgeInsets.symmetric(vertical: 16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        minimumSize: const Size(double.infinity, 50), // Ensure button has a good size
      ),
      child: isLoading
          ? const SizedBox(
              width: 24,
              height: 24,
              child: CircularProgressIndicator(
                color: Colors.black, // Or Colors.white depending on button fg
                strokeWidth: 3,
              ),
            )
          : const Text("Continue", style: TextStyle(color: Colors.black)),
    );
  }
}
