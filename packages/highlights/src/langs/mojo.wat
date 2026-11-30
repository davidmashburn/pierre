(module
  (import "../emitter.wat")
  (import "@pierre/wat-tools/lexer-state.wat")

  (import "./python.wat")

  (func $hlMojo
    (call $hlPythonImpl (i32.const 1)))
)
