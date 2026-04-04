import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ApiClient {
  final Dio _dio;
  final FlutterSecureStorage _secureStorage;

  // Use your machine's IP address for the Android emulator. 'localhost' will not work.
  // Find it with `ipconfig` on Windows or `ifconfig` on macOS/Linux.
  static const String _baseUrl = 'http://192.168.1.100:5000/api'; // <-- IMPORTANT: Change this IP

  ApiClient(this._dio, this._secureStorage) {
    _dio.options.baseUrl = _baseUrl;
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final prefs = await SharedPreferences.getInstance();
          final accessToken = prefs.getString('accessToken');
          if (accessToken != null) {
            options.headers['Authorization'] = 'Bearer $accessToken';
          }
          return handler.next(options);
        },
        onError: (DioException e, handler) async {
          if (e.response?.statusCode == 401) {
            // If a 401 response is received, refresh the token
            try {
              final newAccessToken = await _refreshToken();
              if (newAccessToken != null) {
                // Store the new token
                final prefs = await SharedPreferences.getInstance();
                await prefs.setString('accessToken', newAccessToken);

                // Retry the original request with the new token
                e.requestOptions.headers['Authorization'] = 'Bearer $newAccessToken';
                final response = await _dio.fetch(e.requestOptions);
                return handler.resolve(response);
              }
            } catch (refreshError) {
              // If refresh fails, proceed with the error
              return handler.next(e);
            }
          }
          return handler.next(e);
        },
      ),
    );
  }

  Dio get dio => _dio;

  Future<String?> _refreshToken() async {
    try {
      final refreshToken = await _secureStorage.read(key: 'refreshToken');
      if (refreshToken == null) return null;

      // We need a separate Dio instance to avoid interceptor loop
      final refreshDio = Dio(BaseOptions(baseUrl: _baseUrl));
      final response = await refreshDio.post(
        '/auth/refresh',
        options: Options(headers: {'Cookie': 'refreshToken=$refreshToken'}),
      );

      if (response.statusCode == 200) {
        return response.data['accessToken'];
      }
    } catch (e) {
      // Handle refresh token failure (e.g., log out user)
    }
    return null;
  }
}