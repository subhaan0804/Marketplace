import 'package:flutter/material.dart';
import 'SignUp.dart';  // Import SignUpPage for navigation

class SignInPage extends StatefulWidget {
  @override
  _SignInPageState createState() => _SignInPageState();
}

class _SignInPageState extends State<SignInPage> {
  final _formKey = GlobalKey<FormState>();

  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _passwordController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  void _onContinue() {
    if (_formKey.currentState!.validate()) {
      print("Signing in...");
      // Add your sign-in logic here
    }
  }

  void _onSkip() {
    print("Skipped sign in");
  }

  void _onCreateAccount() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => SignUpPage()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Sign In'),
        automaticallyImplyLeading: false,
      ),
      body: SingleChildScrollView(
        padding: EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            children: [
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
                validator: (value) => (value == null || value.isEmpty) ? 'Enter password' : null,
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

              // Don't have account? Create account
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text("Don't have an account? "),
                  GestureDetector(
                    onTap: _onCreateAccount,
                    child: Text(
                      'Create account',
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.primary,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  )
                ],
              ),

              SizedBox(height: 24),

              // Or sign in with
              Text('Or sign in with'),

              SizedBox(height: 16),

              // Social buttons: Google and Apple
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  IconButton(
                    iconSize: 40,
                    icon: Icon(Icons.g_mobiledata, color: Colors.red),
                    onPressed: () {
                      print("Google Sign In");
                    },
                  ),
                  SizedBox(width: 32),
                  IconButton(
                    iconSize: 40,
                    icon: Icon(Icons.apple, color: Colors.black),
                    onPressed: () {
                      print("Apple Sign In");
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
