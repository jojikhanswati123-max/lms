import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

export default function SetupDemo() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState('');

  const setupDemoUsers = async () => {
    setLoading(true);
    setError('');
    setResults([]);

    try {
      const demoUsers = [
        {
          email: 'admin@gmail.com',
          password: '123123',
          role: 'admin',
          full_name: 'Admin User',
        },
        {
          email: 'teacher@gmail.com',
          password: '123123',
          role: 'teacher',
          full_name: 'Teacher User',
        },
        {
          email: 'student@gmail.com',
          password: '123123',
          role: 'student',
          full_name: 'Student User',
        },
      ];

      const setupResults = [];

      for (const user of demoUsers) {
        try {
          // Check if user already exists
          const { data: existingProfile } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', user.email)
            .maybeSingle();

          if (existingProfile) {
            setupResults.push({
              email: user.email,
              role: user.role,
              status: 'exists',
              message: 'User already exists',
            });
            continue;
          }

          // Sign up the user
          const { data: authData, error: authError } = await supabase.auth.signUp({
            email: user.email,
            password: user.password,
          });

          if (authError) {
            throw new Error(authError.message);
          }

          if (authData.user) {
            // Create profile
            const { error: profileError } = await supabase
              .from('profiles')
              .insert({
                id: authData.user.id,
                email: user.email,
                full_name: user.full_name,
                role: user.role,
              });

            if (profileError) {
              throw new Error(profileError.message);
            }

            setupResults.push({
              email: user.email,
              role: user.role,
              status: 'success',
              message: 'Successfully created',
            });
          }
        } catch (err: unknown) {
          setupResults.push({
            email: user.email,
            role: user.role,
            status: 'error',
            message: err instanceof Error ? err.message : 'Unknown error',
          });
        }
      }

      setResults(setupResults);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Setup Demo Accounts</h1>
          <p className="text-gray-600 mb-6">
            Create demo accounts for testing the LMS Academy platform with different roles.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-900 mb-3 font-semibold">Demo Credentials:</p>
            <div className="space-y-2 text-sm text-blue-800 font-mono">
              <div>Admin: admin@gmail.com / 123123</div>
              <div>Teacher: teacher@gmail.com / 123123</div>
              <div>Student: student@gmail.com / 123123</div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="text-red-800 text-sm">{error}</div>
            </div>
          )}

          {results.length > 0 && (
            <div className="mb-6 space-y-2">
              {results.map((result, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-lg border flex items-start gap-3 ${
                    result.status === 'success'
                      ? 'bg-green-50 border-green-200'
                      : result.status === 'exists'
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <CheckCircle
                    className={`flex-shrink-0 mt-0.5 ${
                      result.status === 'success'
                        ? 'text-green-600'
                        : result.status === 'exists'
                        ? 'text-yellow-600'
                        : 'text-red-600'
                    }`}
                    size={20}
                  />
                  <div>
                    <p className="font-semibold text-sm capitalize">
                      {result.role}: {result.email}
                    </p>
                    <p
                      className={`text-xs mt-1 ${
                        result.status === 'success'
                          ? 'text-green-700'
                          : result.status === 'exists'
                          ? 'text-yellow-700'
                          : 'text-red-700'
                      }`}
                    >
                      {result.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={setupDemoUsers}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
          >
            {loading && <Loader className="animate-spin" size={20} />}
            {loading ? 'Setting up accounts...' : 'Create Demo Accounts'}
          </button>

          {results.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-600 mb-4">
                You can now log in with any of the demo accounts created above.
              </p>
              <a
                href="/"
                className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Go to Login
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
