import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:mobile/api/api_client.dart';
import 'package:mobile/repositories/auth_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';

// Global providers for dependencies
final dioProvider = Provider<Dio>((ref) => Dio());
final secureStorageProvider = Provider<FlutterSecureStorage>((ref) => const FlutterSecureStorage());

final apiClientProvider = Provider<ApiClient>((ref) {
  return ApiClient(ref.watch(dioProvider), ref.watch(secureStorageProvider));
});

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  final apiClient = ref.watch(apiClientProvider);
  return AuthRepository(apiClient.dio, ref.watch(secureStorageProvider));
});

// State Notifier for Authentication State
enum AuthState { unknown, authenticated, unauthenticated }

final authStateProvider = StateNotifierProvider<AuthStateNotifier, AuthState>((ref) {
  return AuthStateNotifier(ref.watch(authRepositoryProvider));
});

class AuthStateNotifier extends StateNotifier<AuthState> {
  final AuthRepository _authRepository;

  AuthStateNotifier(this._authRepository) : super(AuthState.unknown) {
    _checkAuthStatus();
  }

  Future<void> _checkAuthStatus() async {
    final prefs = await SharedPreferences.getInstance();
    if (prefs.getString('accessToken') != null) {
      state = AuthState.authenticated;
    } else {
      state = AuthState.unauthenticated;
    }
  }

  Future<void> login(String email, String password) async {
    await _authRepository.login(email, password);
    state = AuthState.authenticated;
  }

  Future<void> register(String email, String password, {String? name}) async {
    await _authRepository.register(email, password, name: name);
    state = AuthState.authenticated;
  }

  Future<void> logout() async {
    await _authRepository.logout();
    state = AuthState.unauthenticated;
  }
}