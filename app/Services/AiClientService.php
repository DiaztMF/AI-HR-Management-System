<?php

namespace App\Services;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

/**
 * Client OpenAI-compatible dengan fallback multi-tier (9Router, Gemini, dan Nvidia NIM) serta validasi JSON.
 */
class AiClientService
{
    /**
     * Mengirim permintaan chat completion dan memastikan responsnya berupa JSON valid sesuai aturan validasi.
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
     * Mengirim permintaan chat completion dengan daftar function tools untuk kebutuhan Tool Calling Telegram Bot.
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
                $payload = [
                    'model' => $target['model'],
                    'messages' => $messages,
                    'temperature' => 0.1,
                ];

                if ($tools !== []) {
                    $payload['tools'] = $tools;
                }

                $response = $this->postChatCompletion($target, $payload);

                if (! $response->successful()) {
                    $lastError = sprintf('HTTP %d dari model %s', $response->status(), $target['model']);

                    continue;
                }

                $body = $this->decodeResponsePayload($response);
                $message = $body['choices'][0]['message'] ?? null;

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

        $nimBaseUrl = rtrim((string) config('services.nvidia_nim.base_url'), '/');
        $nimApiKey = (string) config('services.nvidia_nim.api_key');
        $nimPrimaryModel = (string) config('services.nvidia_nim.primary_model');
        $nimFallbackModel = (string) config('services.nvidia_nim.fallback_model');

        if ($nimBaseUrl !== '' && $nimApiKey !== '' && $nimPrimaryModel !== '') {
            $targets[] = [
                'base_url' => $nimBaseUrl,
                'api_key' => $nimApiKey,
                'model' => $nimPrimaryModel,
            ];
        }

        if ($nimBaseUrl !== '' && $nimApiKey !== '' && $nimFallbackModel !== '' && $nimFallbackModel !== $nimPrimaryModel) {
            $targets[] = [
                'base_url' => $nimBaseUrl,
                'api_key' => $nimApiKey,
                'model' => $nimFallbackModel,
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
        $response = $this->postChatCompletion($target, [
            'model' => $target['model'],
            'messages' => $messages,
            'temperature' => 0.1,
        ]);

        if (! $response->successful()) {
            throw new RuntimeException(sprintf('HTTP %d dari model %s', $response->status(), $target['model']));
        }

        $body = $this->decodeResponsePayload($response);
        $content = $body['choices'][0]['message']['content'] ?? null;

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
            ->timeout(60)
            ->post($target['base_url'].'/chat/completions', $payload);
    }

    /**
     * Mem-parsing body JSON OpenAI-compatible sambil menghapus trailing `data: [DONE]` dari adapter 9Router.
     *
     * @return array<string, mixed>
     */
    private function decodeResponsePayload(Response $response): array
    {
        $decoded = $response->json();

        if (is_array($decoded)) {
            return $decoded;
        }

        $cleaned = preg_replace('/\s*data:\s*\[DONE\]\s*$/i', '', trim($response->body()));

        if (is_string($cleaned)) {
            $fallback = json_decode(trim($cleaned), true);

            if (is_array($fallback)) {
                return $fallback;
            }
        }

        return [];
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJsonContent(string $content): array
    {
        $cleaned = trim($content);

        if (preg_match('/```(?:json)?\s*(\{.*?\})\s*```/is', $cleaned, $matches) === 1) {
            $cleaned = trim($matches[1]);
        } elseif (! str_starts_with($cleaned, '{') && preg_match('/(\{.*\})/s', $cleaned, $matches) === 1) {
            $cleaned = trim($matches[1]);
        }

        $decoded = json_decode($cleaned, true);

        if (! is_array($decoded)) {
            throw new RuntimeException('Output AI bukan JSON yang valid.');
        }

        return $decoded;
    }
}
