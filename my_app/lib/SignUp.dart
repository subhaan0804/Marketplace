import 'package:flutter/material.dart';
import 'SignIn.dart';  // Import SignInPage for navigation

class SignUpPage extends StatefulWidget {
  @override
  _SignUpPageState createState() => _SignUpPageState();
}

class _SignUpPageState extends State<SignUpPage> {
  final _formKey = GlobalKey<FormState>();

  final TextEditingController _usernameController = TextEditingController();
  final TextEditingController _emailController    = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();
  final TextEditingController _rePasswordController = TextEditingController();
  final TextEditingController _phoneController    = TextEditingController();

  @override
  void dispose() {
    _usernameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _rePasswordController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  void _onContinue() {
    if (_formKey.currentState!.validate()) {
      // Add your signup logic here
      print("All fields valid! Continue...");
    }
  }

  void _onSkip() {
    print("Skipped sign up");
  }

  void _onSignIn() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => SignInPage()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Sign Up'),
        automaticallyImplyLeading: false,
      ),
      body: SingleChildScrollView(
        padding: EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
              // Username
              TextFormField(
                controller: _usernameController,
                decoration: InputDecoration(labelText: 'Username'),
                validator: (value) =>
                    value == null || value.isEmpty ? 'Enter username' : null,
              ),
              SizedBox(height: 12),

              // Email
              TextFormField(
                controller: _emailController,
                decoration: InputDecoration(labelText: 'Email'),
                keyboardType: TextInputType.emailAddress,
                validator: (value) {
                  if(value == null || value.isEmpty) return 'Enter email';
                  final emailRegex = RegExp(r'^[^@]+@[^@]+\.[^@]+');
                  if(!emailRegex.hasMatch(value)) return 'Enter valid email';
                  return null;
                },
              ),
              SizedBox(height: 12),

              // Password
              TextFormField(
                controller: _passwordController,
                decoration: InputDecoration(labelText: 'Password'),
                obscureText: true,
                validator: (value) => (value == null || value.length < 6)
                    ? 'Password must be 6+ chars'
                    : null,
              ),
              SizedBox(height: 12),

              // Re-enter Password
              TextFormField(
                controller: _rePasswordController,
                decoration: InputDecoration(labelText: 'Re-enter Password'),
                obscureText: true,
                validator: (value) {
                  if(value == null || value.isEmpty) return 'Re-enter password';
                  if(value != _passwordController.text) return 'Passwords do not match';
                  return null;
                },
              ),
              SizedBox(height: 12),

              // Phone Number
              TextFormField(
                controller: _phoneController,
                decoration: InputDecoration(labelText: 'Phone Number'),
                keyboardType: TextInputType.phone,
                validator: (value) =>
                    value == null || value.isEmpty ? 'Enter phone number' : null,
              ),
              SizedBox(height: 24),

              // Continue button
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _onContinue,
                  child: Text('Continue'),
                ),
              ),

              SizedBox(height: 16),

              // Skip for now button
              TextButton(
                onPressed: _onSkip,
                child: Text('Skip for now'),
              ),

              SizedBox(height: 24),

              // Already have account? Sign In
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text('Already have an account? '),
                  GestureDetector(
                    onTap: _onSignIn,
                    child: Text(
                      'Sign In',
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  )
                ],
              ),

              SizedBox(height: 24),

              // Or sign up with
              Text('Or sign up with'),

              SizedBox(height: 16),

              // Social buttons: Google and Apple
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  IconButton(
                    iconSize: 40,
                    icon: Icon(Icons.g_mobiledata, color: Colors.red),
                    onPressed: () {
                      print("Google Sign Up");
                    },
                  ),
                  SizedBox(width: 32),
                  IconButton(
                    iconSize: 40,
                    icon: Icon(Icons.apple, color: Colors.black),
                    onPressed: () {
                      print("Apple Sign Up");
                    },
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
