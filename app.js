import 'dotenv/config';
import express from 'express';
import fetch from 'node-fetch'

const app = express();
const PORT = process.env.PORT || 4002

app.set('view engine', 'ejs');
app.use(express.urlencoded({extended: true}));

app.get('/', (req, res) => {
  res.render('index', { originalText: '', corrected: '' });
});


app.post('/correct', async (req,res) =>{
    const text = req.body.text.trim();
    if(!text){
        return res.render('index', {
            corrected: 'Please enter some text to correct',
            originalText: text
        });
    };
    try{
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions',{
            method: 'POST',
            headers:{
                'Content-Type': 'application/json',
                Authorization: `Bearer ${process.env.OPENROUTER_KEY}`
            },
            body: JSON.stringify({
                model: 'openai/gpt-5-chat',
                messages: [{role: 'system', content: 'You are a helpful assistant'},
                    {role: 'user', content: `Correct the following text ${text}. Please return only the corrected text in one line without explanations.`}
                ],
                max_tokens: 100,
                n: 1,
                stop: null,
                temperature: 1
            })
        });
        const data = await response.json();
        const correctedText = data.choices[0].message.content;

        // console.log('responseee ',data)
        // console.log('corrected Text:', correctedText)

        console.log("API responded:", response.status);
        if(!response.ok){
            return res.render('index', {
                corrected: 'Please try again later',
                originalText: text
            });
        }

        return res.render('index',{
            corrected: correctedText,
            originalText: text
        });
    }
    catch(err){
        console.log(err);
        return res.render('index',{
            corrected: 'Error Please try again',
            originalText: text
        })
    }
});

app.listen(PORT, ()=>{
    console.log(`Server is listening at PORT ${PORT}`);
});