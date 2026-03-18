
This is a spec for a Vane feature to report and optionally log model performance while running queries.

In all the places Vane invokes a model, it collects whatever performance statistics the model provides.

At the moment, we support just ollama.

## Statistics

All statistics are logged in JSON objects.
They are pre formatted for display to the UI.


For ollama models, the expected statistics are:

[Usage](https://docs.ollama.com/api/usage#usage)
by Ollama, date  at Ollama
> Ollama’s API responses include metrics that can be used for measuring performance and model usage:
> - `total_duration`: How long the response took to generate
> - `load_duration`: How long the model took to load
> - `prompt_eval_count`: How many input tokens were processed
> - `prompt_eval_duration`: How long it took to evaluate the prompt
> - `eval_count`: How many output tokens were processes
> - `eval_duration`: How long it took to generate the output tokens

In addition, Vane tracks content length of the input request (json key: "request_len") and of the output response ("response_len").

Statistics are reported as JSON objects containing whichever of the above keys are present in a particular response.

## logging
Configured by item named "log performance statistics", values are false (default), true to generate log entries.

If enabled, vane logs:

An entry for each request initiated.  Entry includes object: `{"id": <sequenceNumber>, "length": <contentLengthBytes>}`.
An additional entry for each response received, whether it's a chunk (streaming) or the complete response. 
Entry includes object `{"id":<sequenceNumber>, "request_id":<reqId>, ...}` including whatever performance statistics are recognized.

`<sequenceNumber>` is intended to be a simple counter 1, 2, 3..., but must be  unique within a given Vane session.

## Show Response
Configured by item named "show last response", false is default, true displays statistics in the UI.

The statistics are included in the wait message, updated every 2 seconds.  The update represents just the last request or response processed in the back end.

The string displayed in the wait message is: 

```
Request <sequence>, response <streaming/done>, times: load <load>, prompt <prompt>, eval <eval>; tokens: prompt <prompt>, eval <eval>.
```
All durations rendered as ssss.mmm, whole seconds and milliseconds.  token counts rendered with underscore as separator every 3 digits.
> 