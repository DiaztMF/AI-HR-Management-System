<?php

namespace App\Services;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

class AiClientService
{
    /**
     * Send a chat completion request expecting a structured JSON object response.
     *
     * @param  array<int, array<string, mixed>>  $messages
     * @param  array<string, array<int, mixed>>|null  $validationRules
     * @return array<string, mixed>
     */
    public function chatJson(array $messages, ?array $validationRules = null): array
    {
        $targets = $this->resolveTargets();

        if ($targets === []) {
            throw new RuntimeException('Tidak ada endpoint/model AI yang terkonfigurasi.');
        }

        $lastError = 'Pemanggilan AI gagal.';

        foreach ($targets as $target) {
            try {
                $content = $this->requestJsonContent($target, $messages);
                $decoded = $this->decodeJsonContent($content);

                if ($validationRules !== null) {
                    $validator = Validator::make($decoded, $validationRules);
                    if ($validator->fails()) {
                        $lastError = 'Validasi skema JSON AI gagal: '.$validator->errors()->first();

                        continue;
                    }
                }

                return $decoded;
            } catch (\Throwable $e) {
                $lastError = $e->getMessage();
            }
        }

        throw new RuntimeException($lastError);
    }

    /**
     * Send a chat completion request with OpenAI function tools.
     *
     * @param  array<int, array<string, mixed>>  $messages
     * @param  array<int, array<string, mixed>>  $tools
     * @return array<string, mixed>
     */
    public function chatWithTools(array $messages, array $tools): array
    {
        $targets = $this->resolveTargets();

        if ($targets === []) {
            throw new RuntimeException('Tidak ada endpoint/model AI yang terkonfigurasi.');
        }

        $lastError = 'Pemanggilan AI Tool Calling gagal.';

        foreach ($targets as $target) {
            try {
                $response = $this->postChatCompletion($target, [
                    'model' => $target['model'],
                    'messages' => $messages,
                    'tools' => $tools,
                    'temperature' => 0.1,
                ]);

                if (! $response->successful()) {
                    $lastError = sprintf('HTTP %d dari model %s', $response->status(), $target['model']);

                    continue;
                }

                $message = $response->json('choices.0.message');

                if (is_array($message)) {
                    return $message;
                }

                $lastError = 'Respons choices.0.message kosong dari AI.';
            } catch (\Throwable $e) {
                $lastError = $e->getMessage();
            }
        }

        throw new RuntimeException($lastError);
    }

    /**
     * @return array<int, array{base_url: string, api_key: string, model: string}>
     */
    private function resolveTargets(): array
    {
        $targets = [];

        $llmBaseUrl = rtrim((string) config('services.llm.base_url'), '/');
        $llmApiKey = (string) config('services.llm.api_key');
        $primaryModel = (string) config('services.llm.primary_model');
        $fallbackModel = (string) config('services.llm.fallback_model');

        if ($llmBaseUrl !== '' && $llmApiKey !== '' && $primaryModel !== '') {
            $targets[] = [
                'base_url' => $llmBaseUrl,
                'api_key' => $llmApiKey,
                'model' => $primaryModel,
            ];
        }

        if ($llmBaseUrl !== '' && $llmApiKey !== '' && $fallbackModel !== '' && $fallbackModel !== $primaryModel) {
            $targets[] = [
                'base_url' => $llmBaseUrl,
                'api_key' => $llmApiKey,
                'model' => $fallbackModel,
            ];
        }

        $geminiApiKey = (string) config('services.gemini.api_key');
        $geminiBaseUrl = rtrim((string) config('services.gemini.base_url'), '/');

        if ($geminiApiKey !== '' && $geminiBaseUrl !== '') {
            $targets[] = [
                'base_url' => $geminiBaseUrl,
                'api_key' => $geminiApiKey,
                'model' => 'gemini-2.5-flash',
            ];
        }

        return $targets;
    }

    /**
     * @param  array{base_url: string, api_key: string, model: string}  $target
     * @param  array<int, array<string, mixed>>  $messages
     */
    private function requestJsonContent(array $target, array $messages): string
    {
        $payload = [
            'model' => $target['model'],
            'messages' => $messages,
            'response_format' => ['type' => 'json_object'],
            'temperature' => 0.1,
        ];

        $response = $this->postChatCompletion($target, $payload);

        if ($response->status() === 400) {
            unset($payload['response_format']);
            $response = $this->postChatCompletion($target, $payload);
        }

        if (! $response->successful()) {
            throw new RuntimeException(sprintf('HTTP %d dari model %s', $response->status(), $target['model']));
        }

        $content = $response->json('choices.0.message.content');

        if (! is_string($content) || trim($content) === '') {
            throw new RuntimeException('Konten respons AI kosong.');
        }

        return $content;
    }

    /**
     * @param  array{base_url: string, api_key: string, model: string}  $target
     * @param  array<string, mixed>  $payload
     */
    private function postChatCompletion(array $target, array $payload): Response
    {
        return Http::withToken($target['api_key'])
            ->acceptJson()
            ->timeout(45)
            ->post($target['base_url'].'/chat/completions', $payload);
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJsonContent(string $content): array
    {
        $cleaned = trim($content);

        if (preg_match('/^```(?:json)?\s*(.*?)\s*```$/is', $cleaned, $matches) === 1) {
            $cleaned = trim($matches[1]);
        }

        $decoded = json_decode($cleaned, true);

        if (! is_array($decoded)) {
            throw new RuntimeException('Output AI bukan JSON yang valid.');
        }

        return $decoded;
    }
}
