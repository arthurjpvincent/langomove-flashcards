/* Recording policy of the voice check (prompt 21): how long to record, when to stop, how to shrink the upload.
 *
 * Pure functions, no DOM: the recorder (pronunciation_studio.js) and the infographic app (src/voicecheck/) both use the
 * same rules, and node can test them (apps/lexicon/tests/test_recording_policy.py).
 *
 *  - maxSeconds(text, serviceMax): 2.5 s + 0.6 s per syllable of the target, at least 4 s, at most 12 s (and never more
 *    than the audio service accepts). "Each player has a number!" (7-8 syllables) gets about 7 s.
 *  - createStopper(): feed it the level of the microphone (RMS, 0..1) with the time; it answers "stop" once the person
 *    has spoken and then stayed silent for 1.2 s, or once maxAfterSpeechMs have passed SINCE THE FIRST WORD (the maximum
 *    counts from the first word: a speaker who waits 1.5 s then talks slowly is not cut off), or when nobody has spoken
 *    for maxWaitMs. The delay before the first word is never a "final silence".
 *  - downsample(samples, from, to): box-filter resampling, so that 12 s of speech is 0.38 MB (16 kHz, 16 bit), far
 *    under the audio service's upload cap whatever the sound card's rate (a 12 s clip at 48 kHz would be 1.15 MB).
 */
(function (root, factory) {
    if (typeof module === "object" && module.exports) module.exports = factory();
    else root.RecordingPolicy = factory();
})(typeof self !== "undefined" ? self : this, function () {
    "use strict";

    var POLICY = {
        BASE_SECONDS: 2.5,
        SECONDS_PER_SYLLABLE: 0.6,
        MIN_SECONDS: 4,
        MAX_SECONDS: 12,
        SILENCE_STOP_MS: 1200,      // silence after the last word that ends the recording
        SILENCE_STOP_LONG_MS: 2000, // same, when the sentence has a break inside (two sentences: a slow speaker pauses)
        MAX_WAIT_MS: 8000,          // nobody spoke at all for this long: stop (the page says it heard nothing)
        VOICE_RMS: 0.015,           // at or above: someone is speaking (about -36 dBFS)
        TARGET_RATE: 16000
    };

    // Syllables of an English text, estimated by its groups of vowels (y counts only in a word with no other vowel:
    // "my", "fly"). Rough on purpose: it only sizes a time limit, which the silence stop usually beats.
    function estimateSyllables(text) {
        var words = String(text || "").toLowerCase().match(/[a-z']+/g) || [];
        var total = 0;
        words.forEach(function (word) {
            var groups = word.match(/[aeiou]+/g);
            if (!groups) groups = word.indexOf("y") >= 0 ? ["y"] : [];
            total += Math.max(1, groups.length);
        });
        return Math.max(1, total);
    }

    // 1.2 s of silence ends the recording; 2 s for a text with a sentence break inside ("Correct basket! One point!"):
    // slow speakers pause longer there (measured: 1.55 s at a slow pace), and a stop between the two would lose the second.
    function silenceMs(text) {
        var inner = /[.!?:;\u2014\u2013]\s+\S/.test(String(text || "").trim());
        return inner ? POLICY.SILENCE_STOP_LONG_MS : POLICY.SILENCE_STOP_MS;
    }

    function maxSeconds(text, serviceMax) {
        var seconds = POLICY.BASE_SECONDS + POLICY.SECONDS_PER_SYLLABLE * estimateSyllables(text);
        seconds = Math.max(POLICY.MIN_SECONDS, Math.min(POLICY.MAX_SECONDS, seconds));
        var ceiling = Number(serviceMax);
        if (ceiling > 0) seconds = Math.min(seconds, ceiling);
        return Math.round(seconds * 10) / 10;
    }

    function createStopper(options) {
        var opts = options || {};
        var silenceMs = opts.silenceMs || POLICY.SILENCE_STOP_MS;
        var voice = opts.voiceRms || POLICY.VOICE_RMS;
        var maxAfterSpeech = opts.maxAfterSpeechMs || Infinity;
        var maxWait = opts.maxWaitMs || POLICY.MAX_WAIT_MS;
        var spoken = false;
        var firstVoice = null;
        var lastVoice = null;
        var started = null;
        var shown = 0;
        return {
            feed: function (rms, nowMs) {
                if (started === null) started = nowMs;
                if (rms >= voice) {
                    if (!spoken) { spoken = true; firstVoice = nowMs; }
                    lastVoice = nowMs;
                }
                if (spoken && nowMs - lastVoice >= silenceMs) return "stop";
                if (spoken && nowMs - firstVoice >= maxAfterSpeech) return "stop";
                if (!spoken && nowMs - started >= maxWait) return "stop";
                return null;
            },
            // 0..1, never goes back: how far the recording is from its end (for the progress ring)
            progress: function (nowMs) {
                if (started === null) return 0;
                var value = spoken ? (nowMs - firstVoice) / maxAfterSpeech : (nowMs - started) / maxWait;
                shown = Math.max(shown, Math.min(1, Math.max(0, value)));
                return shown;
            },
            hasSpoken: function () { return spoken; }
        };
    }

    function downsample(samples, fromRate, toRate) {
        var target = toRate || POLICY.TARGET_RATE;
        if (!samples || !samples.length || !fromRate || fromRate <= target) return samples;
        var ratio = fromRate / target;
        var length = Math.floor(samples.length / ratio);
        var out = new Float32Array(length);
        for (var i = 0; i < length; i += 1) {
            var begin = Math.floor(i * ratio);
            var end = Math.min(samples.length, Math.floor((i + 1) * ratio));
            var sum = 0;
            for (var j = begin; j < end; j += 1) sum += samples[j];
            out[i] = end > begin ? sum / (end - begin) : 0;
        }
        return out;
    }

    return {
        POLICY: POLICY,
        estimateSyllables: estimateSyllables,
        maxSeconds: maxSeconds,
        silenceMs: silenceMs,
        createStopper: createStopper,
        downsample: downsample
    };
});
