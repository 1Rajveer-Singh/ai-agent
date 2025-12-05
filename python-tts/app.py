from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from gtts import gTTS
import io
import os
import re

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://127.0.0.1:3000"])

def clean_text_for_speech(text):
    """Clean text for better speech synthesis"""
    if not text:
        return ""
    
    # Remove markdown formatting
    text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)  # Bold
    text = re.sub(r'\*(.+?)\*', r'\1', text)      # Italic
    text = re.sub(r'`(.+?)`', r'\1', text)        # Code
    text = re.sub(r'#{1,6}\s*', '', text)          # Headers
    text = re.sub(r'\[(.+?)\]\(.+?\)', r'\1', text)  # Links
    
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    
    return text

@app.route('/api/tts', methods=['POST'])
def text_to_speech():
    try:
        data = request.get_json()
        text = data.get('text', '')
        lang = data.get('lang', 'en')
        
        if not text:
            return jsonify({'error': 'No text provided'}), 400
        
        # Clean text for speech
        clean_text = clean_text_for_speech(text)
        
        if not clean_text:
            return jsonify({'error': 'No valid text after cleaning'}), 400
        
        # Limit text length for reasonable response time
        if len(clean_text) > 5000:
            clean_text = clean_text[:5000]
        
        # Create speech using gTTS
        tts = gTTS(text=clean_text, lang=lang, slow=False)
        
        # Save to bytes buffer
        audio_buffer = io.BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)
        
        return send_file(
            audio_buffer,
            mimetype='audio/mpeg',
            as_attachment=False
        )
    except Exception as e:
        print(f"TTS Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'service': 'python-tts'})

@app.route('/', methods=['GET'])
def root():
    return jsonify({
        'service': 'Brane Storm TTS Server',
        'status': 'running',
        'endpoints': {
            '/api/tts': 'POST - Convert text to speech',
            '/health': 'GET - Health check'
        }
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"🎙️ Brane Storm TTS Server starting on port {port}")
    print(f"📡 CORS enabled for localhost:3000")
    app.run(host='0.0.0.0', port=port, debug=True)
