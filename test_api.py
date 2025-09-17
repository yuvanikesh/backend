import os
from dotenv import load_dotenv
from openai import OpenAI
from deepgram import DeepgramClient, DeepgramClientOptions

# Load keys
load_dotenv()
openai_key = os.getenv('OPENAI_API_KEY')
deepgram_key = os.getenv('DEEPGRAM_API_KEY')

def test_openai():
    print(' Testing OpenAI...')
    try:
        client = OpenAI(api_key=openai_key)
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[{'role': 'user', 'content': 'Say Hello'}]
        )
        print(' OpenAI Test Passed:', response.choices[0].message.content)
    except Exception as e:
        print(' OpenAI Test Failed:', e)

def test_deepgram():
    print(' Testing Deepgram...')
    try:
        options = DeepgramClientOptions(options={'keepalive': 'true'})
        dg = DeepgramClient(deepgram_key, options)
        print(' Deepgram Key Looks Valid.')
    except Exception as e:
        print(' Deepgram Test Failed:', e)

def classify_department(text):
    print(f'\n Classifying department for:\n\"{text}\"')
    prompt = f'''Given the following service request or complaint, identify the appropriate department from the following categories: Electrical, Municipality, Emergency, or Other. Respond only with the department name.

Text: \"{text}\"
'''
    try:
        client = OpenAI(api_key=openai_key)
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[{'role': 'user', 'content': prompt}]
        )
        department = response.choices[0].message.content.strip()
        print(' Classified Department:', department)
    except Exception as e:
        print(' Classification Failed:', e)

if __name__ == '__main__':
    test_openai()
    test_deepgram()
    classify_department('There is a broken street light that has been flickering all night.')
