import React from 'react';
import './App.css';
import AppRouter from './Router';
import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import { Theme } from '@radix-ui/themes';
import { HelmetProvider } from 'react-helmet-async';

// Chakra의 기본 body 배경·글자색(흰색/검정)이 다크모드를 덮지 않도록 색상 토큰을 쓴다 (#54)
const chakraTheme = extendTheme({
  styles: {
    global: {
      body: { bg: 'var(--tm-surface)', color: 'var(--tm-text)' },
    },
  },
});

function App() {
  return (
    <HelmetProvider>
      <ChakraProvider theme={chakraTheme}>
        <Theme accentColor="tomato">
          <AppRouter />
        </Theme>
      </ChakraProvider>
    </HelmetProvider>
  );
}

export default App;
