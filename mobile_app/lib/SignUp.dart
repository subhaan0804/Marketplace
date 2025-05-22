import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'SignIn.dart';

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
  @override
void dispose() {
  _usernameController.dispose();
  _emailController.dispose();
  _passwordController.dispose();
  _confirmPasswordController.dispose();
  _phoneController.dispose();
  super.dispose();
}

  bool _isLoading = false;

  void _signUp() async {
    final email = _emailController.text.trim();
    final password = _passwordController.text.trim();
    final confirmPassword = _confirmPasswordController.text.trim();

    if (email.isEmpty || password.isEmpty || confirmPassword.isEmpty) {
      _showError("Please fill in all required fields");
      return;
    }

    if (password != confirmPassword) {
      _showError("Passwords do not match");
      return;
    }

    try {
      setState(() => _isLoading = true);
      await Future.delayed(Duration(seconds: 1)); // Simulate network call

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Account created successfully!")),
      );

      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => SignInPage()),
      );
    } catch (e) {
      _showError("Sign up failed");
    } finally {
      setState(() => _isLoading = false);
    }
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final orange = Color(0xFFF5A623);
    final beige = Color(0xFFF8EBDD);

    return Scaffold(
      backgroundColor: beige,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: ListView(
            children: [
              RichText(
                text: TextSpan(
                  style: TextStyle(fontSize: 26, fontWeight: FontWeight.bold),
                  children: [
                    TextSpan(text: "Create", style: TextStyle(color: orange)),
                    TextSpan(text: " Account", style: TextStyle(color: Colors.black)),
                  ],
                ),
              ),
              SizedBox(height: 24),
              _buildTextField("Username"),
              _buildTextField("Email"),
              _buildTextField("Password", obscure: true),
              _buildTextField("Re-enter password", obscure: true),
              _buildTextField("Phone Number"),
              SizedBox(height: 10),
              Row(
                children: [
                  Text("Already have an account? "),
                  GestureDetector(
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => SignInPage())),
                    child: Text("Sign in", style: TextStyle(color: orange)),
                  ),
                ],
              ),
              SizedBox(height: 24),
              _buildButton("Continue", orange, Colors.white),
              SizedBox(height: 12),
              _buildButton("Skip for now", beige, Colors.black),
              SizedBox(height: 24),
              Row(
                children: [
                  Expanded(child: Divider(thickness: 1)),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 10),
                    child: Text("OR"),
                  ),
                  Expanded(child: Divider(thickness: 1)),
                ],
              ),
              SizedBox(height: 16),              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  _socialButton("asset/google-icon.svg"),
                  SizedBox(width: 24),
                  _socialButton("asset/apple-icon.svg"),
                  SizedBox(width: 24),
                  _socialButton("asset/Microsoft_icon.svg.svg"),
                ],
              )
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildTextField(String hint, {bool obscure = false}) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextField(
        obscureText: obscure,
        decoration: InputDecoration(
          hintText: hint,
          border: OutlineInputBorder(),
          isDense: true,
        ),
      ),
    );
  }

  Widget _buildButton(String label, Color bg, Color fg) {
    return ElevatedButton(
      onPressed: _isLoading ? null : () {
        if (label == "Continue") _signUp();
      },
      style: ElevatedButton.styleFrom(
        backgroundColor: bg,
        foregroundColor: fg,
        padding: EdgeInsets.symmetric(vertical: 16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
      child: Text(label),
    );
  }
  Widget _socialButton(String iconPath) {
    String provider = 'Unknown';
    if (iconPath.contains('google')) {
      provider = 'Google';
    } else if (iconPath.contains('apple')) {
      provider = 'Apple';
    } else if (iconPath.contains('Microsoft')) {
      provider = 'Microsoft';
    }
    
    return InkWell(
      onTap: () {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('$provider Sign In Clicked')),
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
          iconPath,
          width: 24,
          height: 24,
        ),
      ),
    );
  }
}
