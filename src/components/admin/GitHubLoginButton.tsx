'use client'

import React from 'react'

export const GitHubLoginButton: React.FC = () => {
  return (
    <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--theme-elevation-150)' }}>
      <a
        href="/api/auth/github"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          width: '100%',
          padding: '0.75rem 1rem',
          borderRadius: 'var(--style-radius-s)',
          backgroundColor: 'var(--theme-elevation-900)',
          color: 'var(--theme-elevation-0)',
          fontWeight: 600,
          fontSize: '0.875rem',
          textDecoration: 'none',
        }}
      >
        Sign in with GitHub
      </a>
    </div>
  )
}

export default GitHubLoginButton
