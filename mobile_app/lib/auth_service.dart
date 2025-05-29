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
  Map<String, dynamic>? get userProfile => _userProfile;  String? get displayName => _userProfile?['username'] ?? _currentUser?.displayName ?? _currentUser?.email;
  bool get isLoading => _isLoading;
  bool get isGuest => _isGuest;
  String? get errorMessage => _errorMessage;
  String? get resetPasswordMessage => _resetPasswordMessage;

  AuthService() {
    _firebaseAuth.authStateChanges().listen(_onAuthStateChanged);
  }

  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }

  void clearResetPasswordMessage() {
    _resetPasswordMessage = null;
    notifyListeners();
  }  bool _isSigningUp = false; // Flag to track if we're in the middle of signup
    Future<void> _onAuthStateChanged(User? user) async {
    if (user != null) {
      try {
        final idToken = await user.getIdToken();
        if (idToken != null) {
          // Don't auto-sync user data if we're in the middle of signup
          // The signup method will handle the sync with complete data
          if (!_isSigningUp) {
            final response = await _apiService.processUser(idToken, {
              'email': user.email,
              'displayName': user.displayName,
              'phoneNumber': user.phoneNumber,
            });
            
            // Store the backend user profile data
            if (response['user'] != null) {
              _userProfile = response['user'];
            }
          }        }
      } catch (e) {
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
    notifyListeners();
  }

  void continueAsGuest() {
    _isGuest = true;
    _currentUser = null;
    _errorMessage = null;
    notifyListeners();
  }

  bool canAccessApp() {
    return _currentUser != null || _isGuest;
  }

  Future<void> signInWithEmailAndPassword(String email, String password) async {
    try {
      _isLoading = true;
      _errorMessage = null;
      notifyListeners();
      
      await _firebaseAuth.signInWithEmailAndPassword(
        email: email,        password: password,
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
          }        }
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
  }

  Future<void> signInWithGoogle() async {
    try {
      _isLoading = true;
      _errorMessage = null;
      notifyListeners();

      final GoogleSignInAccount? googleUser = await _googleSignIn.signIn();
      
      if (googleUser == null) {
        throw Exception('Google sign in was cancelled');
      }

      final GoogleSignInAuthentication googleAuth = await googleUser.authentication;
      final credential = GoogleAuthProvider.credential(
        accessToken: googleAuth.accessToken,
        idToken: googleAuth.idToken,
      );      await _firebaseAuth.signInWithCredential(credential);
    } catch (e) {
      _errorMessage = _getReadableErrorMessage(e);
      notifyListeners();
      rethrow;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> signOut() async {
    try {
      if (_currentUser != null) {
        final idToken = await _currentUser!.getIdToken();
        if (idToken != null) {          try {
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
  }
  Future<String?> sendPasswordResetEmail(String email) async {
    try {
      _isLoading = true;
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
        case 'user-not-found':
          return 'No user found with this email.';
        case 'wrong-password':
          return 'Wrong password provided.';
        case 'email-already-in-use':
          return 'An account already exists with this email.';
        case 'invalid-email':
          return 'Please enter a valid email address.';
        case 'operation-not-allowed':
          return 'This operation is not allowed.';
        case 'weak-password':
          return 'The password provided is too weak.';
        case 'network-request-failed':
          return 'Network error. Please check your connection.';
        case 'user-disabled':
          return 'This account has been disabled. Please contact support.';
        case 'too-many-requests':
          return 'Too many attempts. Please try again later.';
        case 'invalid-verification-code':
          return 'Invalid verification code. Please try again.';
        case 'invalid-verification-id':
          return 'Invalid verification. Please restart the sign in process.';
        default:
          return e.message ?? 'An error occurred. Please try again.';
      }
    } else if (e is TimeoutException) {
      return 'Request timed out. Please check your connection and try again.';
    } else if (e is SocketException) {
      return 'Network error. Please check your connection.';
    }
    return e.toString();
  }
}
