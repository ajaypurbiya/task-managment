import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AuthRepository {
  final Dio _dio;
  final FlutterSecureStorage _secureStorage;

  AuthRepository(this._dio, this._secureStorage);

  Future<void> login(String email, String password) async {
    final response = await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });

    await _handleAuthResponse(response);
  }

  Future<void> register(String email, String password, {String? name}) async {
    final response = await _dio.post('/auth/register', data: {
      'email': email,
      'password': password,
      'name': name,
    });

    await _handleAuthResponse(response);
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('accessToken');
    await _secureStorage.delete(key: 'refreshToken');
    // Inform backend to revoke the token
    try {
      await _dio.post('/auth/logout');
    } catch (_) {
      // Ignore errors on logout
    }
  }

  Future<void> _handleAuthResponse(Response response) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('accessToken', response.data['accessToken']);
    final refreshToken = response.headers['set-cookie']?[0].split(';')[0].split('=')[1];
    if (refreshToken != null) {
      await _secureStorage.write(key: 'refreshToken', value: refreshToken);
    }
  }
}