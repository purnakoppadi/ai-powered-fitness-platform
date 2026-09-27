import React from 'react'
import ReactDOM from 'react-dom/client'

import { Provider } from 'react-redux'
import { store } from './store/store'

import { ThemeProvider, CssBaseline } from '@mui/material'
import theme from './theme'

import App from './App'

import { AuthProvider } from 'react-oauth2-code-pkce'
import { authConfig } from './authConfig'

import './index.css'

const root = ReactDOM.createRoot(document.getElementById('root'))

root.render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <AuthProvider
      authConfig={authConfig}
      loadingComponent={<div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, sans-serif',
        color: '#64748B',
      }}>Loading...</div>}
    >
      <Provider store={store}>
        <App />
      </Provider>
    </AuthProvider>
  </ThemeProvider>
)