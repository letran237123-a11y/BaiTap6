import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error) {
    console.error('UI error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-sm">
          <h2 className="text-xl font-semibold">Co loi giao dien</h2>
          <p className="mt-2 text-sm opacity-80">
            He thong gap loi khong mong muon. Hay tai lai trang hoac thu lai thao tac.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Thu lai
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
