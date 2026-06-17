package app

import _ "embed"

//go:embed static/index.html
var homePageHTML string

//go:embed static/openapi.json
var openAPISpecJSON string
