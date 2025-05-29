import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart'; // For ChangeNotifier
import 'package:google_sign_in/google_sign_in.dart'; // Add this import
import 'package:http/http.dart' as http;
import 'dart:convert'; // For jsonEncode
import 'dart:async'; // For TimeoutException

// Define the base URL for your backend API
const String _apiBaseUrl = kReleaseMode 
    ? 'YOUR_PRODUCTION_API_URL_HERE' // Replace with your actual production URL
    // For physical device testing, replace with your computer's local network IP address:
    // e.g., 'http://192.168.1.100:3000/api' 
    : 'http://192.168.0.123:3000/api'; // <-- IMPORTANT: CONFIGURE THIS
    // : 'http://10.0.2.2:3000/iapi'; // Use this for Android emulator

class AuthService with ChangeNotifier {
  final FirebaseAuth _firebaseAuth = FirebaseAuth.instance;
  final GoogleSignIn _googleSignIn = GoogleSignIn(); // Add this instance
  User? _currentUser;
  String? _authToken;
  bool _isLoading = false;
  String? _errorMessage; // For Firebase auth errors
  String? _processUserError; // For backend /process-user errors
  String? _resetPasswordMessage; // For password reset status

  User? get currentUser => _currentUser;
  String? get authToken => _authToken;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  String? get processUserError => _processUserError;
  String? get resetPasswordMessage => _resetPasswordMessage; // Getter for reset password message

  AuthService() {
    print("[AuthService] Initializing and listening to authStateChanges."); // DEBUG
    print("[AuthService] API Base URL: $_apiBaseUrl"); // Log the API base URL
    _firebaseAuth.authStateChanges().listen(_onAuthStateChanged);
  }

  Future<void> _onAuthStateChanged(User? user) async {
    print("[AuthService] _onAuthStateChanged triggered. User: ${user?.uid}"); // DEBUG
    _isLoading = true;
    _errorMessage = null;
    _processUserError = null;
    _resetPasswordMessage = null; // Reset on auth state change
    // notifyListeners(); // Initial notification, consider if needed or if it causes too many rebuilds.

    if (user == null) {
      print("[AuthService] User is null. Signing out state."); // DEBUG
      _currentUser = null;
      _authToken = null;
      _isLoading = false;
      print("[AuthService] Notifying listeners after sign out state update."); // DEBUG
      notifyListeners();
      return;
    }

    _currentUser = user;
    print("[AuthService] User is not null. CurrentUser set to: ${user.uid}"); // DEBUG
    try {
      print("[AuthService] Attempting to get ID token for user: ${user.uid}"); // DEBUG
      _authToken = await user.getIdToken();
      print("[AuthService] ID token fetched. Calling _callProcessUserEndpoint."); // DEBUG
      await _callProcessUserEndpoint(user, _authToken!);
    } catch (e) {
      _processUserError = 'Error processing user with backend: ${e.toString()}';
      print('[AuthService] Error in _onAuthStateChanged during token refresh or backend call: $e');
    } finally {
      _isLoading = false;
      print("[AuthService] _onAuthStateChanged finally block. Notifying listeners. isLoading: $_isLoading, currentUser: ${_currentUser?.uid}, processUserError: $_processUserError"); // DEBUG
      notifyListeners();
    }
  }

  Future<void> _callProcessUserEndpoint(User firebaseUser, String token) async {
    _processUserError = null;
    print("[AuthService] _callProcessUserEndpoint for user: ${firebaseUser.uid}, displayName: ${firebaseUser.displayName}"); // DEBUG
    print("[AuthService] Attempting to POST to: $_apiBaseUrl/auth/process-user"); // Log the URL

    http.Response? response; // Declare response here to access in catch

    try {
      response = await http.post(
        Uri.parse('$_apiBaseUrl/auth/process-user'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode({
          'uid': firebaseUser.uid,
          'email': firebaseUser.email,
          'displayName': firebaseUser.displayName, // Ensure this is the latest displayName
        }),
      ).timeout(const Duration(seconds: 15)); // Added timeout (e.g., 15 seconds)

      // Log raw response details immediately after receiving it
      print("[AuthService] Received response from backend. Status code: ${response.statusCode}");
      print("[AuthService] Response body: ${response.body}");

      if (response.statusCode == 200 || response.statusCode == 201) {
        final responseData = jsonDecode(response.body);
        print('[AuthService] Backend processed user successfully: ${responseData['message']}');
      } else {
        // Attempt to decode errorData only if body is not empty and looks like JSON
        String errorMsg = 'Failed to process user with backend. Status: ${response.statusCode}';
        if (response.body.isNotEmpty) {
          try {
            final errorData = jsonDecode(response.body);
            print('[AuthService] Backend /process-user error (decoded): ${errorData['error']}');
            errorMsg = errorData['error'] ?? errorMsg;
          } catch (e) {
            print('[AuthService] Could not decode error response body: $e. Raw body: ${response.body}');
            errorMsg = 'Failed to process user with backend. Non-JSON error response. Status: ${response.statusCode}';
          }
        }
        _processUserError = errorMsg;
        // Check against the potentially updated errorMsg from decoded JSON
        if (_processUserError == 'AUTH_USER_NOT_FOUND') { 
          print("[AuthService] AUTH_USER_NOT_FOUND from backend. Signing out client."); // DEBUG
          await signOut(); 
        }
      }
    } on TimeoutException catch (e) {
      print('[AuthService] Timeout calling /process-user endpoint: $e');
      _processUserError = 'The connection to the server timed out. Please check your network and try again.';
    } catch (e) {
      print('[AuthService] Generic error calling /process-user endpoint. Type: ${e.runtimeType}, Error: $e');
      if (response != null) {
        print('[AuthService] Error occurred. Last known response status: ${response.statusCode}, body: ${response.body}');
      } else {
        print('[AuthService] Error occurred before response was received.');
      }
      _processUserError = 'Could not connect to the server to process user. Please try again later.';
    }
  }

  Future<void> signUpWithEmailAndPassword(String email, String password, {String? displayName}) async {
    print("[AuthService] signUpWithEmailAndPassword called."); // DEBUG
    _isLoading = true;
    _errorMessage = null;
    _processUserError = null;
    _resetPasswordMessage = null; // Reset on new action
    notifyListeners(); // Notify for initial loading state
    try {
      UserCredential userCredential = await _firebaseAuth.createUserWithEmailAndPassword(
        email: email,
        password: password,
      );
      print("[AuthService] Firebase user created: ${userCredential.user?.uid}"); // DEBUG
      if (userCredential.user != null && displayName != null && displayName.isNotEmpty) {
        print("[AuthService] Updating display name to: $displayName for user ${userCredential.user!.uid}"); // DEBUG
        await userCredential.user!.updateDisplayName(displayName);
        print("[AuthService] Display name update initiated. _onAuthStateChanged will pick up the latest user state.");
      }
      print("[AuthService] signUpWithEmailAndPassword completed successfully (Firebase part)."); // DEBUG
    } on FirebaseAuthException catch (e) {
      _errorMessage = e.message ?? 'An unknown error occurred during sign up.';
      print('[AuthService] FirebaseAuthException during sign up: ${e.code} - ${e.message}');
      _isLoading = false; // Ensure loading is false on error
      notifyListeners(); // Notify on error
    } catch (e) {
      _errorMessage = 'An unexpected error occurred: ${e.toString()}';
      print('[AuthService] Unexpected error during sign up: $e');
      _isLoading = false; // Ensure loading is false on error
      notifyListeners(); // Notify on error
    } finally {
      print("[AuthService] signUpWithEmailAndPassword finally block. Current isLoading: $_isLoading"); // DEBUG
    }
  }

  Future<void> signInWithEmailAndPassword(String email, String password) async {
    print("[AuthService] signInWithEmailAndPassword called."); // DEBUG
    _isLoading = true;
    _errorMessage = null;
    _processUserError = null;
    _resetPasswordMessage = null; // Reset on new action
    notifyListeners();
    try {
      await _firebaseAuth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );
      print("[AuthService] Firebase sign-in successful. _onAuthStateChanged will handle the rest."); // DEBUG
    } on FirebaseAuthException catch (e) {
      _errorMessage = e.message ?? 'An unknown error occurred during sign in.';
      print('[AuthService] FirebaseAuthException during sign in: ${e.code} - ${e.message}');
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _errorMessage = 'An unexpected error occurred: ${e.toString()}';
      print('[AuthService] Unexpected error during sign in: $e');
      _isLoading = false;
      notifyListeners();
    } finally {
      print("[AuthService] signInWithEmailAndPassword finally block. isLoading: $_isLoading"); // DEBUG
    }
  }

  Future<void> signOut() async {
    print("[AuthService] signOut called."); // DEBUG
    _isLoading = true;
    _resetPasswordMessage = null; // Reset on new action
    // notifyListeners(); // Notifying here might be too soon, _onAuthStateChanged will handle it.
    try {
      // First, sign out from Google to ensure the account chooser appears next time if desired.
      // Check if the user was signed in with Google.
      // Note: _googleSignIn.currentUser will be null if not signed in with Google or after disconnect/signOut.
      // It's generally safe to call signOut on _googleSignIn even if not currently signed in with it.
      await _googleSignIn.signOut();
      print("[AuthService] Google signOut successful."); // DEBUG

      // Then, sign out from Firebase.
      await _firebaseAuth.signOut();
      print("[AuthService] Firebase signOut successful. _onAuthStateChanged will handle state update."); // DEBUG
      // _onAuthStateChanged will handle setting _currentUser and _authToken to null
    } catch (e) {
      _errorMessage = 'Error signing out: ${e.toString()}';
      print('[AuthService] Error during sign out: $e');
      _isLoading = false; // Ensure loading is false on error
      notifyListeners(); // Notify on error
    } finally {
      print("[AuthService] signOut finally block. isLoading: $_isLoading"); // DEBUG
      // If successful, _onAuthStateChanged handles the final isLoading=false and notifyListeners.
      // If error, it's handled in catch block.
    }
  }

  // Placeholder for Google Sign-In
  Future<void> signInWithGoogle() async {
    print("[AuthService] signInWithGoogle called."); // DEBUG
    _isLoading = true;
    _errorMessage = null;
    _processUserError = null;
    _resetPasswordMessage = null; // Reset on new action
    notifyListeners();

    try {
      // Trigger the Google Sign-In flow
      final GoogleSignInAccount? googleUser = await _googleSignIn.signIn();

      if (googleUser == null) {
        // The user canceled the sign-in
        _errorMessage = 'Google Sign-In cancelled by user.';
        print('[AuthService] Google Sign-In cancelled by user.');
        _isLoading = false;
        notifyListeners();
        return;
      }

      // Obtain the auth details from the request
      final GoogleSignInAuthentication googleAuth = await googleUser.authentication;

      // Create a new credential
      final AuthCredential credential = GoogleAuthProvider.credential(
        accessToken: googleAuth.accessToken,
        idToken: googleAuth.idToken,
      );

      // Once signed in, return the UserCredential
      await _firebaseAuth.signInWithCredential(credential);
      print("[AuthService] Firebase sign-in with Google credential successful. _onAuthStateChanged will handle the rest."); // DEBUG
      // _onAuthStateChanged will be triggered, setting isLoading to false and notifying listeners
      // after backend processing.

    } on FirebaseAuthException catch (e) {
      _errorMessage = e.message ?? 'An unknown error occurred during Google sign in.';
      print('[AuthService] FirebaseAuthException during Google sign in: ${e.code} - ${e.message}');
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _errorMessage = 'An unexpected error occurred during Google Sign-In: ${e.toString()}';
      print('[AuthService] Unexpected error during Google Sign-In: $e');
      _isLoading = false;
      notifyListeners();
    }
    // No finally block setting isLoading = false here, as _onAuthStateChanged will handle it
    // if the sign-in with credential was successful. If it failed, catch blocks handle it.
  }

  Future<String?> sendPasswordResetEmail(String email) async {
    print("[AuthService] sendPasswordResetEmail called for email: $email"); // DEBUG
    _isLoading = true;
    _errorMessage = null; 
    _processUserError = null; 
    _resetPasswordMessage = null; 
    notifyListeners();

    try {
      await _firebaseAuth.sendPasswordResetEmail(email: email);
      _resetPasswordMessage = "Password reset email sent successfully. Please check your inbox.";
      print("[AuthService] Password reset email sent successfully for $email."); // DEBUG
    } on FirebaseAuthException catch (e) {
      _resetPasswordMessage = e.message ?? "An unknown error occurred while sending password reset email.";
      print('[AuthService] FirebaseAuthException during sendPasswordResetEmail: ${e.code} - ${e.message}');
    } catch (e) {
      _resetPasswordMessage = "An unexpected error occurred: ${e.toString()}";
      print('[AuthService] Unexpected error during sendPasswordResetEmail: $e');
    } finally {
      _isLoading = false;
      print("[AuthService] sendPasswordResetEmail finally block. Message: $_resetPasswordMessage"); // DEBUG
      notifyListeners();
    }
    return _resetPasswordMessage;
  }

  void clearResetPasswordMessage() {
    if (_resetPasswordMessage != null) {
      _resetPasswordMessage = null;
      notifyListeners();
    }
  }
}
