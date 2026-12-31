// modul AMD untuk penerapan RequireJS
define([], function () {
  return {
    appName: "CinePop",
    version: "1.0.0",
    getGreeting() {
      return `${this.appName} v${this.version} ready!`
    },
  }
})
