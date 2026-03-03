module.exports = {
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            colors: {
                primary: "#F37346",
                secondary: "#3F61AC",
                secondbrown: "#8B513B",
                bggrey: "#EEF1F4",
            },
            fontFamily: {
                pextralight: ["var(--font-unbounded)", "sans-serif"],
                plight: ["var(--font-unbounded)", "sans-serif"],
                pregular: ["var(--font-unbounded)", "sans-serif"],
                pmedium: ["var(--font-unbounded)", "sans-serif"],
                psemibold: ["var(--font-unbounded)", "sans-serif"],
                pbold: ["var(--font-unbounded)", "sans-serif"],
                pextrabold: ["var(--font-unbounded)", "sans-serif"],
                pblack: ["var(--font-unbounded)", "sans-serif"],
                isecondary: ["var(--font-inter)", "sans-serif"],
            },
        },
    },
    plugins: [],
};