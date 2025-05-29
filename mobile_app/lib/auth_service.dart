import 'dart:async';
import 'dart:io';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'api_service.dart';

class AuthService with ChangeNotifier {
  final FirebaseAuth _firebaseAuth = FirebaseAuth.instance;
  final GoogleSignIn _googleSignIn = GoogleSignIn();
  final ApiService _apiService = ApiService();
  
  User? _currentUser;
  Map<String, dynamic>? _userProfile; // Store backend user profile data
  bool _isLoading = false;
  bool _isGuest = false;
  String? _errorMessage;
  String? _resetPasswordMessage;

  User? get currentUser => _currentUser;
  Map<String, dynamic>? get userProfile => _userProfile;
  String? get displayName => _userProfile?['username'] ?? _currentUser?.displayName ?? _currentUser?.email;
  bool get isLoading => _isLoading;
  bool get isGuest => _isGuest;
  String? get errorMessage => _errorMessage;
  String? get resetPasswordMessage => _resetPasswordMessage;  AuthService() {
    _firebaseAuth.authStateChanges().listen(_onAuthStateChanged);
  }

  bool _isSigningUp = false; // Flag to track if we're in the middle of signup

  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }

  void clearResetPasswordMessage() {
    _resetPasswordMessage = null;
    notifyListeners();
  }  Future<void> _onAuthStateChanged(User? user) async {
    print('_onAuthStateChanged called with user: ${user?.email}');
    if (user != null) {
      try {
        final idToken = await user.getIdToken();
        if (idToken != null) {
          // Don't auto-sync user data if we're in the middle of signup
          // The signup method will handle the sync with complete data
          if (!_isSigningUp) {
            final response = await _apiService.processUser(idToken, {
              'email': user.email,
              'username': user.displayName,  // Send displayName as username for Google Sign-In
              'phoneNumber': user.phoneNumber,
              'photoURL': user.photoURL,     // Include photoURL for profile picture
            });
            
            // Store the backend user profile data
            if (response['user'] != null) {
              _userProfile = response['user'];
            }
          }        }
      } catch (e) {
        print('Error in _onAuthStateChanged: $e');
        // Warning: Failed to process user with backend
        // Don't throw here as we want to keep the user logged in even if backend sync fails
      }
    } else {
      _userProfile = null; // Clear profile data when user logs out
    }
    _currentUser = user;
    if (user != null) {
      _isGuest = false;
    }
    print('About to call notifyListeners - _currentUser: ${_currentUser?.email}, _isGuest: $_isGuest');
    notifyListeners();
    print('notifyListeners called');
  }void continueAsGuest() {
    _isGuest = true;
    _currentUser = null;
    notifyListeners();
  }

  bool canAccessApp() {
    return _currentUser != null || _isGuest;
  }  Future<void> signInWithEmailAndPassword(String email, String password) async {
    try {
      _isLoading = true;
      _errorMessage = null;
      notifyListeners();
      
      await _firebaseAuth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );
    } catch (e) {
      _errorMessage = _getReadableErrorMessage(e);
      notifyListeners();
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }  Future<void> signUpWithEmailAndPassword(String email, String password, String name, {String? phone}) async {
    try {
      _isLoading = true;
      _isSigningUp = true; // Set signup flag
      _errorMessage = null;
      notifyListeners();

      final userCredential = await _firebaseAuth.createUserWithEmailAndPassword(
        email: email,
        password: password,
      );

      await userCredential.user?.updateDisplayName(name);
      
      // Update user profile in backend with phone number
      if (userCredential.user != null) {
        final idToken = await userCredential.user!.getIdToken();
        if (idToken != null) {
          final userData = {
            'email': email,
            'username': name,
            'phoneNumber': phone,
          };
          
          final response = await _apiService.processUser(idToken, userData);
          
          // Store the backend user profile data from signup response
          if (response['user'] != null) {
            _userProfile = response['user'];
          }
        }
      }
    } catch (e) {
      _errorMessage = _getReadableErrorMessage(e);
      notifyListeners();
      rethrow;
    } finally {
      _isLoading = false;
      _isSigningUp = false; // Clear signup flag
      notifyListeners();
    }
  }  Future<void> signInWithGoogle() async {
    try {
      print('signInWithGoogle called');
      _isLoading = true;
      _errorMessage = null;
      notifyListeners();

      final GoogleSignInAccount? googleUser = await _googleSignIn.signIn();
      
      if (googleUser == null) {
        print('Google sign in cancelled by user');
        // User cancelled - don't show error, just silently return
        return;
      }

      print('Google user obtained: ${googleUser.email}');
      final GoogleSignInAuthentication googleAuth = await googleUser.authentication;
      final credential = GoogleAuthProvider.credential(
        accessToken: googleAuth.accessToken,
        idToken: googleAuth.idToken,
      );

      print('About to sign in with credential');
      await _firebaseAuth.signInWithCredential(credential);
      print('signInWithCredential completed');
    } catch (e) {
      print('Error in signInWithGoogle: $e');
      _errorMessage = _getReadableErrorMessage(e);
      notifyListeners();
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }Future<void> signOut() async {
    try {
      if (_currentUser != null) {
        final idToken = await _currentUser!.getIdToken();
        if (idToken != null) {
          try {
            await _apiService.logout(idToken);
          } catch (e) {
            // Warning: Failed to logout from backend
            // Continue with local logout even if backend fails
          }
        }
      }

      await Future.wait([
        _firebaseAuth.signOut(),
        _googleSignIn.signOut(),
      ]);
    } catch (e) {
      _errorMessage = _getReadableErrorMessage(e);
      notifyListeners();
    }
  }  Future<String?> sendPasswordResetEmail(String email) async {
    try {
      _isLoading = true;
      _resetPasswordMessage = null;
      _errorMessage = null;
      notifyListeners();
      
      // Use Firebase Auth directly instead of backend API
      await _firebaseAuth.sendPasswordResetEmail(email: email);
      _resetPasswordMessage = 'Password reset email sent. Please check your inbox.';
      notifyListeners();
      return _resetPasswordMessage;
    } catch (e) {
      _errorMessage = _getReadableErrorMessage(e);
      notifyListeners();
      return _errorMessage;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
  String _getReadableErrorMessage(dynamic e) {
    if (e is FirebaseAuthException) {
      switch (e.code) {
        // Sign-in errors
        case 'user-not-found':
        case 'wrong-password':
        case 'invalid-credential':
          return 'Invalid email or password. Please try again.';
        case 'user-disabled':
          return 'This account has been disabled. Please contact support.';
        case 'too-many-requests':
          return 'Too many failed attempts. Please wait a few minutes and try again.';
        
        // Sign-up errors
        case 'email-already-in-use':
          return 'An account with this email already exists. Try signing in instead.';
        case 'weak-password':
          return 'Password is too weak. Please choose a stronger password.';
        
        // General validation errors
        case 'invalid-email':
          return 'Please enter a valid email address.';
        case 'missing-email':
          return 'Please enter your email address.';
        case 'missing-password':
          return 'Please enter your password.';
        
        // Network and connection errors
        case 'network-request-failed':
          return 'No internet connection. Please check your network and try again.';
        case 'timeout':
          return 'Request timed out. Please try again.';
        
        // Google sign-in errors
        case 'account-exists-with-different-credential':
          return 'An account already exists with this email using a different sign-in method.';
        case 'credential-already-in-use':
          return 'This Google account is already linked to another user.';
        case 'popup-blocked':
          return 'Popup was blocked. Please allow popups and try again.';
        case 'popup-closed-by-user':
          return 'Sign-in was cancelled. Please try again.';
        
        // Password reset errors
        case 'invalid-action-code':
          return 'Invalid or expired reset link. Please request a new one.';
        case 'expired-action-code':
          return 'Reset link has expired. Please request a new one.';
        
        // Verification errors
        case 'invalid-verification-code':
          return 'Invalid verification code. Please try again.';
        case 'invalid-verification-id':
          return 'Verification expired. Please restart the process.';
        
        // Permission and operation errors
        case 'operation-not-allowed':
          return 'This sign-in method is not available. Please contact support.';
        case 'unauthorized-domain':
          return 'This domain is not authorized for sign-in.';
        
        // Generic fallback
        default:
          return 'Something went wrong. Please try again.';
      }
    } else if (e is TimeoutException) {
      return 'Connection timed out. Please check your internet and try again.';
    } else if (e is SocketException) {
      return 'No internet connection. Please check your network and try again.';
    }
    return 'An unexpected error occurred. Please try again.';
  }
}
