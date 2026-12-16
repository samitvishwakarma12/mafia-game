import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred."
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
    if (this.props.onReset) {
      this.props.onReset();
    } else if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: "24px",
            background: "linear-gradient(180deg, #091121 0%, #101c36 100%)",
            color: "#f5efe6",
            textAlign: "center"
          }}
        >
          <div
            style={{
              maxWidth: "460px",
              width: "100%",
              padding: "28px 24px",
              borderRadius: "20px",
              background: "rgba(16, 28, 52, 0.9)",
              border: "1px solid rgba(244, 185, 82, 0.3)"
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontSize: "0.7rem",
                fontWeight: 800,
                letterSpacing: "1.5px",
                color: "#f4b952",
                marginBottom: "8px"
              }}
            >
              RECOVERY MODE
            </span>
            <h1 style={{ margin: "0 0 10px", fontSize: "1.45rem" }}>
              Something went wrong
            </h1>
            <p style={{ margin: "0 0 18px", color: "#b5c0d4", fontSize: "0.9rem", lineHeight: 1.5 }}>
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              style={{
                border: "none",
                borderRadius: "12px",
                padding: "12px 22px",
                background: "linear-gradient(135deg, #ffe094 0%, #f4b952 100%)",
                color: "#091121",
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Recover &amp; Reload
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
