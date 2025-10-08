import { StatusBar } from 'expo-status-bar';
import React, { useContext } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthContext, AuthProvider } from './src/context/AuthContext';
import SignInScreen from './src/screens/SignInScreen';
import FeedScreen from './src/screens/FeedScreen';

const Stack = createNativeStackNavigator();

function Root() {
  const { token, loading } = useContext(AuthContext);
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator>
        {token ? (
          <>
            <Stack.Screen name="Feed" component={FeedScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ClassMembers" component={require('./src/screens/ClassMembersScreen').default} options={{ title: 'สมาชิกชั้นปี' }} />
          </>
        ) : (
          <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Sign In' }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}
