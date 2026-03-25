<p align="center">
    <br/>
    <picture> 
        <source media="(prefers-color-scheme: dark)" srcset="EXTERNAL_URL_REMOVED" width="500" style="max-width: 100%;">
        <source media="(prefers-color-scheme: light)" srcset="EXTERNAL_URL_REMOVED" width="500" style="max-width: 100%;">
        <img alt="transformers.js javascript library logo" src="EXTERNAL_URL_REMOVED" width="500" style="max-width: 100%;">
    </picture>
    <br/>
</p>

<p align="center">
    <a href="EXTERNAL_URL_REMOVED">
        <img alt="NPM" src="EXTERNAL_URL_REMOVED">
    </a>
    <a href="EXTERNAL_URL_REMOVED">
        <img alt="NPM Downloads" src="EXTERNAL_URL_REMOVED">
    </a>
    <a href="EXTERNAL_URL_REMOVED">
        <img alt="jsDelivr Hits" src="EXTERNAL_URL_REMOVED">
    </a>
    <a href="EXTERNAL_URL_REMOVED">
        <img alt="License" src="EXTERNAL_URL_REMOVED">
    </a>
    <a href="EXTERNAL_URL_REMOVED">
        <img alt="Documentation" src="EXTERNAL_URL_REMOVED">
    </a>
</p>

State-of-the-art Machine Learning for the web. Run 🤗 Transformers directly in your browser, with no need for a server!

Transformers.js is designed to be functionally equivalent to Hugging Face's [transformers](EXTERNAL_URL_REMOVED) python library, meaning you can run the same pretrained models using a very similar API. These models support common tasks in different modalities, such as:

- 📝 **Natural Language Processing**: text classification, named entity recognition, question answering, language modeling, summarization, translation, multiple choice, and text generation.
- 🖼️ **Computer Vision**: image classification, object detection, and segmentation.
- 🗣️ **Audio**: automatic speech recognition and audio classification.
- 🐙 **Multimodal**: zero-shot image classification.

Transformers.js uses [ONNX Runtime](EXTERNAL_URL_REMOVED) to run models in the browser. The best part about it, is that you can easily [convert](#convert-your-models-to-onnx) your pretrained PyTorch, TensorFlow, or JAX models to ONNX using [🤗 Optimum](EXTERNAL_URL_REMOVED).

For more information, check out the full [documentation](EXTERNAL_URL_REMOVED).

## Quick tour

It's super simple to translate from existing code! Just like the python library, we support the `pipeline` API. Pipelines group together a pretrained model with preprocessing of inputs and postprocessing of outputs, making it the easiest way to run models with the library.

<table>
<tr>
<th width="440px" align="center"><b>Python (original)</b></th>
<th width="440px" align="center"><b>Javascript (ours)</b></th>
</tr>
<tr>
<td>

```python
from transformers import pipeline

# Allocate a pipeline for sentiment-analysis
pipe = pipeline('sentiment-analysis')

out = pipe('I love transformers!')
# [{'label': 'POSITIVE', 'score': 0.999806941}]
```

</td>
<td>

```javascript
import { pipeline } from "@xenova/transformers";

// Allocate a pipeline for sentiment-analysis
let pipe = await pipeline("sentiment-analysis");

let out = await pipe("I love transformers!");
// [{'label': 'POSITIVE', 'score': 0.999817686}]
```

</td>
</tr>
</table>

You can also use a different model by specifying the model id or path as the second argument to the `pipeline` function. For example:

```javascript
// Use a different model for sentiment-analysis
let pipe = await pipeline(
  "sentiment-analysis",
  "Xenova/bert-base-multilingual-uncased-sentiment",
);
```

## Installation

To install via [NPM](EXTERNAL_URL_REMOVED), run:

```bash
npm i @xenova/transformers
```

Alternatively, you can use it in vanilla JS, without any bundler, by using a CDN or static hosting. For example, using [ES Modules](EXTERNAL_URL_REMOVED), you can import the library with:

```html
<script type="module">
  import { pipeline } from "EXTERNAL_URL_REMOVED";
</script>
```

## Examples

Want to jump straight in? Get started with one of our sample applications/templates:

| Name                                | Description                               | Links                                                                                                                                                     |
| ----------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Whisper Web                         | Speech recognition w/ Whisper             | [code](EXTERNAL_URL_REMOVED), [demo](EXTERNAL_URL_REMOVED)                                                   |
| Doodle Dash                         | Real-time sketch-recognition game         | [blog](EXTERNAL_URL_REMOVED), [code](EXTERNAL_URL_REMOVED), [demo](EXTERNAL_URL_REMOVED) |
| Code Playground                     | In-browser code completion website        | [code](./examples/code-completion/), [demo](EXTERNAL_URL_REMOVED)                                                      |
| Semantic Image Search (client-side) | Search for images with text               | [code](./examples/semantic-image-search-client/), [demo](EXTERNAL_URL_REMOVED)                               |
| Semantic Image Search (server-side) | Search for images with text (Supabase)    | [code](./examples/semantic-image-search/), [demo](EXTERNAL_URL_REMOVED)                                             |
| Vanilla JavaScript                  | In-browser object detection               | [video](EXTERNAL_URL_REMOVED), [code](./examples/vanilla-js/), [demo](EXTERNAL_URL_REMOVED)     |
| React                               | Multilingual translation website          | [code](./examples/react-translator/), [demo](EXTERNAL_URL_REMOVED)                                                       |
| Text to speech (client-side)        | In-browser speech synthesis               | [code](./examples/text-to-speech-client/), [demo](EXTERNAL_URL_REMOVED)                                             |
| Browser extension                   | Text classification extension             | [code](./examples/extension/)                                                                                                                             |
| Electron                            | Text classification application           | [code](./examples/electron/)                                                                                                                              |
| Next.js (client-side)               | Sentiment analysis (in-browser inference) | [code](./examples/next-client/), [demo](EXTERNAL_URL_REMOVED)                                                            |
| Next.js (server-side)               | Sentiment analysis (Node.js inference)    | [code](./examples/next-server/), [demo](EXTERNAL_URL_REMOVED)                                                     |
| Node.js                             | Sentiment analysis API                    | [code](./examples/node/)                                                                                                                                  |
| Demo site                           | A collection of demos                     | [code](./examples/demo-site/), [demo](EXTERNAL_URL_REMOVED)                                                                          |

Check out the Transformers.js [template](EXTERNAL_URL_REMOVED) on Hugging Face to get started in one click!

## Custom usage

By default, Transformers.js uses [hosted pretrained models](EXTERNAL_URL_REMOVED) and [precompiled WASM binaries](EXTERNAL_URL_REMOVED), which should work out-of-the-box. You can customize this as follows:

### Settings

```javascript
import { env } from "@xenova/transformers";

// Specify a custom location for models (defaults to '/models/').
env.localModelPath = "/path/to/models/";

// Disable the loading of remote models from the Hugging Face Hub:
env.allowRemoteModels = false;

// Set location of .wasm files. Defaults to use a CDN.
env.backends.onnx.wasm.wasmPaths = "/path/to/files/";
```

For a full list of available settings, check out the [API Reference](EXTERNAL_URL_REMOVED).

### Convert your models to ONNX

We recommend using our [conversion script](EXTERNAL_URL_REMOVED) to convert your PyTorch, TensorFlow, or JAX models to ONNX in a single command. Behind the scenes, it uses [🤗 Optimum](EXTERNAL_URL_REMOVED) to perform conversion and quantization of your model.

```bash
python -m scripts.convert --quantize --model_id <model_name_or_path>
```

For example, convert and quantize [bert-base-uncased](EXTERNAL_URL_REMOVED) using:

```bash
python -m scripts.convert --quantize --model_id bert-base-uncased
```

This will save the following files to `./models/`:

```
bert-base-uncased/
├── config.json
├── tokenizer.json
├── tokenizer_config.json
└── onnx/
    ├── model.onnx
    └── model_quantized.onnx
```

For the full list of supported architectures, see the [Optimum documentation](EXTERNAL_URL_REMOVED).

## Supported tasks/models

Here is the list of all tasks and architectures currently supported by Transformers.js.
If you don't see your task/model listed here or it is not yet supported, feel free
to open up a feature request [here](EXTERNAL_URL_REMOVED).

To find compatible models on the Hub, select the "transformers.js" library tag in the filter menu (or visit [this link](EXTERNAL_URL_REMOVED)).
You can refine your search by selecting the task you're interested in (e.g., [text-classification](EXTERNAL_URL_REMOVED)).

### Tasks

#### Natural Language Processing

| Task                                                                                                   | ID                                            | Description                                                                                    | Supported?                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Conversational](EXTERNAL_URL_REMOVED)                                          | `conversational`                              | Generating conversational text that is relevant, coherent and knowledgable given a prompt.     | ❌                                                                                                                                                                                                                                |
| [Fill-Mask](EXTERNAL_URL_REMOVED)                                                    | `fill-mask`                                   | Masking some of the words in a sentence and predicting which words should replace those masks. | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                              |
| [Question Answering](EXTERNAL_URL_REMOVED)                                  | `question-answering`                          | Retrieve the answer to a question from a given text.                                           | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)            |
| [Sentence Similarity](EXTERNAL_URL_REMOVED)                                | `sentence-similarity`                         | Determining how similar two texts are.                                                         | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)            |
| [Summarization](EXTERNAL_URL_REMOVED)                                            | `summarization`                               | Producing a shorter version of a document while preserving its important information.          | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                     |
| [Table Question Answering](EXTERNAL_URL_REMOVED)                      | `table-question-answering`                    | Answering a question about information from a given table.                                     | ❌                                                                                                                                                                                                                                |
| [Text Classification](EXTERNAL_URL_REMOVED)                                | `text-classification` or `sentiment-analysis` | Assigning a label or class to a given text.                                                    | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)          |
| [Text Generation](EXTERNAL_URL_REMOVED)           | `text-generation`                             | Producing new text by predicting the next word in a sequence.                                  | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                  |
| [Text-to-text Generation](EXTERNAL_URL_REMOVED) | `text2text-generation`                        | Converting one text sequence into another text sequence.                                       | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)        |
| [Token Classification](EXTERNAL_URL_REMOVED)                              | `token-classification` or `ner`               | Assigning a label to each token in a text.                                                     | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)        |
| [Translation](EXTERNAL_URL_REMOVED)                                                | `translation`                                 | Converting text from one language to another.                                                  | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                         |
| [Zero-Shot Classification](EXTERNAL_URL_REMOVED)                      | `zero-shot-classification`                    | Classifying text into classes that are unseen during training.                                 | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED) |

#### Vision

| Task                                                                                          | ID                     | Description                                                                                                                                                                             | Supported?                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Depth Estimation](EXTERNAL_URL_REMOVED)                             | `depth-estimation`     | Predicting the depth of objects present in an image.                                                                                                                                    | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)         |
| [Image Classification](EXTERNAL_URL_REMOVED)                     | `image-classification` | Assigning a label or class to an entire image.                                                                                                                                          | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED) |
| [Image Segmentation](EXTERNAL_URL_REMOVED)                         | `image-segmentation`   | Divides an image into segments where each pixel is mapped to an object. This task has multiple variants such as instance segmentation, panoptic segmentation and semantic segmentation. | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)     |
| [Image-to-Image](EXTERNAL_URL_REMOVED)                                 | `image-to-image`       | Transforming a source image to match the characteristics of a target image or a target image domain.                                                                                    | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)              |
| [Mask Generation](EXTERNAL_URL_REMOVED)                               | `mask-generation`      | Generate masks for the objects in an image.                                                                                                                                             | ❌                                                                                                                                                                                                                         |
| [Object Detection](EXTERNAL_URL_REMOVED)                             | `object-detection`     | Identify objects of certain defined classes within an image.                                                                                                                            | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)         |
| [Video Classification](EXTERNAL_URL_REMOVED)                     | n/a                    | Assigning a label or class to an entire video.                                                                                                                                          | ❌                                                                                                                                                                                                                         |
| [Unconditional Image Generation](EXTERNAL_URL_REMOVED) | n/a                    | Generating images with no condition in any context (like a prompt text or another image).                                                                                               | ❌                                                                                                                                                                                                                         |

#### Audio

| Task                                                                                      | ID                                  | Description                                          | Supported?                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------- | ----------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Audio Classification](EXTERNAL_URL_REMOVED)                 | `audio-classification`              | Assigning a label or class to a given audio.         | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                |
| [Audio-to-Audio](EXTERNAL_URL_REMOVED)                             | n/a                                 | Generating audio from an input audio source.         | ❌                                                                                                                                                                                                                                        |
| [Automatic Speech Recognition](EXTERNAL_URL_REMOVED) | `automatic-speech-recognition`      | Transcribing a given audio into text.                | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED) |
| [Text-to-Speech](EXTERNAL_URL_REMOVED)                             | `text-to-speech` or `text-to-audio` | Generating natural-sounding speech given text input. | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                               |

#### Tabular

| Task                                                                          | ID  | Description                                                         | Supported? |
| ----------------------------------------------------------------------------- | --- | ------------------------------------------------------------------- | ---------- |
| [Tabular Classification](EXTERNAL_URL_REMOVED) | n/a | Classifying a target category (a group) based on set of attributes. | ❌         |
| [Tabular Regression](EXTERNAL_URL_REMOVED)         | n/a | Predicting a numerical value given a set of attributes.             | ❌         |

#### Multimodal

| Task                                                                                                                                      | ID                               | Description                                                                                                                   | Supported?                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Document Question Answering](EXTERNAL_URL_REMOVED)                                                   | `document-question-answering`    | Answering questions on document images.                                                                                       | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)      |
| [Feature Extraction](EXTERNAL_URL_REMOVED)                                                                     | `feature-extraction`             | Transforming raw data into numerical features that can be processed while preserving the information in the original dataset. | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                       |
| [Image-to-Text](EXTERNAL_URL_REMOVED)                                                                               | `image-to-text`                  | Output text from a given image.                                                                                               | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                                  |
| [Text-to-Image](EXTERNAL_URL_REMOVED)                                                                               | `text-to-image`                  | Generates images from input text.                                                                                             | ❌                                                                                                                                                                                                                                           |
| [Visual Question Answering](EXTERNAL_URL_REMOVED)                                                       | `visual-question-answering`      | Answering open-ended questions based on an image.                                                                             | ❌                                                                                                                                                                                                                                           |
| [Zero-Shot Audio Classification](EXTERNAL_URL_REMOVED) | `zero-shot-audio-classification` | Classifying audios into classes that are unseen during training.                                                              | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)        |
| [Zero-Shot Image Classification](EXTERNAL_URL_REMOVED)                                             | `zero-shot-image-classification` | Classifying images into classes that are unseen during training.                                                              | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED) |
| [Zero-Shot Object Detection](EXTERNAL_URL_REMOVED)                                                     | `zero-shot-object-detection`     | Identify objects of classes that are unseen during training.                                                                  | ✅ [(docs)](EXTERNAL_URL_REMOVED)<br>[(models)](EXTERNAL_URL_REMOVED)                |

#### Reinforcement Learning

| Task                                                                          | ID  | Description                                                                                                                                | Supported? |
| ----------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| [Reinforcement Learning](EXTERNAL_URL_REMOVED) | n/a | Learning from actions by interacting with an environment through trial and error and receiving rewards (negative or positive) as feedback. | ❌         |

### Models

1. **[ALBERT](EXTERNAL_URL_REMOVED)** (from Google Research and the Toyota Technological Institute at Chicago) released with the paper [ALBERT: A Lite BERT for Self-supervised Learning of Language Representations](EXTERNAL_URL_REMOVED), by Zhenzhong Lan, Mingda Chen, Sebastian Goodman, Kevin Gimpel, Piyush Sharma, Radu Soricut.
1. **[Audio Spectrogram Transformer](EXTERNAL_URL_REMOVED)** (from MIT) released with the paper [AST: Audio Spectrogram Transformer](EXTERNAL_URL_REMOVED) by Yuan Gong, Yu-An Chung, James Glass.
1. **[BART](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [BART: Denoising Sequence-to-Sequence Pre-training for Natural Language Generation, Translation, and Comprehension](EXTERNAL_URL_REMOVED) by Mike Lewis, Yinhan Liu, Naman Goyal, Marjan Ghazvininejad, Abdelrahman Mohamed, Omer Levy, Ves Stoyanov and Luke Zettlemoyer.
1. **[BEiT](EXTERNAL_URL_REMOVED)** (from Microsoft) released with the paper [BEiT: BERT Pre-Training of Image Transformers](EXTERNAL_URL_REMOVED) by Hangbo Bao, Li Dong, Furu Wei.
1. **[BERT](EXTERNAL_URL_REMOVED)** (from Google) released with the paper [BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding](EXTERNAL_URL_REMOVED) by Jacob Devlin, Ming-Wei Chang, Kenton Lee and Kristina Toutanova.
1. **[Blenderbot](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [Recipes for building an open-domain chatbot](EXTERNAL_URL_REMOVED) by Stephen Roller, Emily Dinan, Naman Goyal, Da Ju, Mary Williamson, Yinhan Liu, Jing Xu, Myle Ott, Kurt Shuster, Eric M. Smith, Y-Lan Boureau, Jason Weston.
1. **[BlenderbotSmall](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [Recipes for building an open-domain chatbot](EXTERNAL_URL_REMOVED) by Stephen Roller, Emily Dinan, Naman Goyal, Da Ju, Mary Williamson, Yinhan Liu, Jing Xu, Myle Ott, Kurt Shuster, Eric M. Smith, Y-Lan Boureau, Jason Weston.
1. **[BLOOM](EXTERNAL_URL_REMOVED)** (from BigScience workshop) released by the [BigScience Workshop](EXTERNAL_URL_REMOVED).
1. **[CamemBERT](EXTERNAL_URL_REMOVED)** (from Inria/Facebook/Sorbonne) released with the paper [CamemBERT: a Tasty French Language Model](EXTERNAL_URL_REMOVED) by Louis Martin*, Benjamin Muller*, Pedro Javier Ortiz Suárez\*, Yoann Dupont, Laurent Romary, Éric Villemonte de la Clergerie, Djamé Seddah and Benoît Sagot.
1. **[Chinese-CLIP](EXTERNAL_URL_REMOVED)** (from OFA-Sys) released with the paper [Chinese CLIP: Contrastive Vision-Language Pretraining in Chinese](EXTERNAL_URL_REMOVED) by An Yang, Junshu Pan, Junyang Lin, Rui Men, Yichang Zhang, Jingren Zhou, Chang Zhou.
1. **[CLAP](EXTERNAL_URL_REMOVED)** (from LAION-AI) released with the paper [Large-scale Contrastive Language-Audio Pretraining with Feature Fusion and Keyword-to-Caption Augmentation](EXTERNAL_URL_REMOVED) by Yusong Wu, Ke Chen, Tianyu Zhang, Yuchen Hui, Taylor Berg-Kirkpatrick, Shlomo Dubnov.
1. **[CLIP](EXTERNAL_URL_REMOVED)** (from OpenAI) released with the paper [Learning Transferable Visual Models From Natural Language Supervision](EXTERNAL_URL_REMOVED) by Alec Radford, Jong Wook Kim, Chris Hallacy, Aditya Ramesh, Gabriel Goh, Sandhini Agarwal, Girish Sastry, Amanda Askell, Pamela Mishkin, Jack Clark, Gretchen Krueger, Ilya Sutskever.
1. **[CLIPSeg](EXTERNAL_URL_REMOVED)** (from University of Göttingen) released with the paper [Image Segmentation Using Text and Image Prompts](EXTERNAL_URL_REMOVED) by Timo Lüddecke and Alexander Ecker.
1. **[CodeGen](EXTERNAL_URL_REMOVED)** (from Salesforce) released with the paper [A Conversational Paradigm for Program Synthesis](EXTERNAL_URL_REMOVED) by Erik Nijkamp, Bo Pang, Hiroaki Hayashi, Lifu Tu, Huan Wang, Yingbo Zhou, Silvio Savarese, Caiming Xiong.
1. **[CodeLlama](EXTERNAL_URL_REMOVED)** (from MetaAI) released with the paper [Code Llama: Open Foundation Models for Code](EXTERNAL_URL_REMOVED) by Baptiste Rozière, Jonas Gehring, Fabian Gloeckle, Sten Sootla, Itai Gat, Xiaoqing Ellen Tan, Yossi Adi, Jingyu Liu, Tal Remez, Jérémy Rapin, Artyom Kozhevnikov, Ivan Evtimov, Joanna Bitton, Manish Bhatt, Cristian Canton Ferrer, Aaron Grattafiori, Wenhan Xiong, Alexandre Défossez, Jade Copet, Faisal Azhar, Hugo Touvron, Louis Martin, Nicolas Usunier, Thomas Scialom, Gabriel Synnaeve.
1. **[ConvBERT](EXTERNAL_URL_REMOVED)** (from YituTech) released with the paper [ConvBERT: Improving BERT with Span-based Dynamic Convolution](EXTERNAL_URL_REMOVED) by Zihang Jiang, Weihao Yu, Daquan Zhou, Yunpeng Chen, Jiashi Feng, Shuicheng Yan.
1. **[ConvNeXT](EXTERNAL_URL_REMOVED)** (from Facebook AI) released with the paper [A ConvNet for the 2020s](EXTERNAL_URL_REMOVED) by Zhuang Liu, Hanzi Mao, Chao-Yuan Wu, Christoph Feichtenhofer, Trevor Darrell, Saining Xie.
1. **[ConvNeXTV2](EXTERNAL_URL_REMOVED)** (from Facebook AI) released with the paper [ConvNeXt V2: Co-designing and Scaling ConvNets with Masked Autoencoders](EXTERNAL_URL_REMOVED) by Sanghyun Woo, Shoubhik Debnath, Ronghang Hu, Xinlei Chen, Zhuang Liu, In So Kweon, Saining Xie.
1. **[DeBERTa](EXTERNAL_URL_REMOVED)** (from Microsoft) released with the paper [DeBERTa: Decoding-enhanced BERT with Disentangled Attention](EXTERNAL_URL_REMOVED) by Pengcheng He, Xiaodong Liu, Jianfeng Gao, Weizhu Chen.
1. **[DeBERTa-v2](EXTERNAL_URL_REMOVED)** (from Microsoft) released with the paper [DeBERTa: Decoding-enhanced BERT with Disentangled Attention](EXTERNAL_URL_REMOVED) by Pengcheng He, Xiaodong Liu, Jianfeng Gao, Weizhu Chen.
1. **[DeiT](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [Training data-efficient image transformers & distillation through attention](EXTERNAL_URL_REMOVED) by Hugo Touvron, Matthieu Cord, Matthijs Douze, Francisco Massa, Alexandre Sablayrolles, Hervé Jégou.
1. **[DETR](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [End-to-End Object Detection with Transformers](EXTERNAL_URL_REMOVED) by Nicolas Carion, Francisco Massa, Gabriel Synnaeve, Nicolas Usunier, Alexander Kirillov, Sergey Zagoruyko.
1. **[DINOv2](EXTERNAL_URL_REMOVED)** (from Meta AI) released with the paper [DINOv2: Learning Robust Visual Features without Supervision](EXTERNAL_URL_REMOVED) by Maxime Oquab, Timothée Darcet, Théo Moutakanni, Huy Vo, Marc Szafraniec, Vasil Khalidov, Pierre Fernandez, Daniel Haziza, Francisco Massa, Alaaeldin El-Nouby, Mahmoud Assran, Nicolas Ballas, Wojciech Galuba, Russell Howes, Po-Yao Huang, Shang-Wen Li, Ishan Misra, Michael Rabbat, Vasu Sharma, Gabriel Synnaeve, Hu Xu, Hervé Jegou, Julien Mairal, Patrick Labatut, Armand Joulin, Piotr Bojanowski.
1. **[DistilBERT](EXTERNAL_URL_REMOVED)** (from HuggingFace), released together with the paper [DistilBERT, a distilled version of BERT: smaller, faster, cheaper and lighter](EXTERNAL_URL_REMOVED) by Victor Sanh, Lysandre Debut and Thomas Wolf. The same method has been applied to compress GPT2 into [DistilGPT2](EXTERNAL_URL_REMOVED), RoBERTa into [DistilRoBERTa](EXTERNAL_URL_REMOVED), Multilingual BERT into [DistilmBERT](EXTERNAL_URL_REMOVED) and a German version of DistilBERT.
1. **[DiT](EXTERNAL_URL_REMOVED)** (from Microsoft Research) released with the paper [DiT: Self-supervised Pre-training for Document Image Transformer](EXTERNAL_URL_REMOVED) by Junlong Li, Yiheng Xu, Tengchao Lv, Lei Cui, Cha Zhang, Furu Wei.
1. **[Donut](EXTERNAL_URL_REMOVED)** (from NAVER), released together with the paper [OCR-free Document Understanding Transformer](EXTERNAL_URL_REMOVED) by Geewook Kim, Teakgyu Hong, Moonbin Yim, Jeongyeon Nam, Jinyoung Park, Jinyeong Yim, Wonseok Hwang, Sangdoo Yun, Dongyoon Han, Seunghyun Park.
1. **[DPT](EXTERNAL_URL_REMOVED)** (from Intel Labs) released with the paper [Vision Transformers for Dense Prediction](EXTERNAL_URL_REMOVED) by René Ranftl, Alexey Bochkovskiy, Vladlen Koltun.
1. **[ELECTRA](EXTERNAL_URL_REMOVED)** (from Google Research/Stanford University) released with the paper [ELECTRA: Pre-training text encoders as discriminators rather than generators](EXTERNAL_URL_REMOVED) by Kevin Clark, Minh-Thang Luong, Quoc V. Le, Christopher D. Manning.
1. **[ESM](EXTERNAL_URL_REMOVED)** (from Meta AI) are transformer protein language models. **ESM-1b** was released with the paper [Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences](EXTERNAL_URL_REMOVED) by Alexander Rives, Joshua Meier, Tom Sercu, Siddharth Goyal, Zeming Lin, Jason Liu, Demi Guo, Myle Ott, C. Lawrence Zitnick, Jerry Ma, and Rob Fergus. **ESM-1v** was released with the paper [Language models enable zero-shot prediction of the effects of mutations on protein function](EXTERNAL_URL_REMOVED) by Joshua Meier, Roshan Rao, Robert Verkuil, Jason Liu, Tom Sercu and Alexander Rives. **ESM-2 and ESMFold** were released with the paper [Language models of protein sequences at the scale of evolution enable accurate structure prediction](EXTERNAL_URL_REMOVED) by Zeming Lin, Halil Akin, Roshan Rao, Brian Hie, Zhongkai Zhu, Wenting Lu, Allan dos Santos Costa, Maryam Fazel-Zarandi, Tom Sercu, Sal Candido, Alexander Rives.
1. **[Falcon](EXTERNAL_URL_REMOVED)** (from Technology Innovation Institute) by Almazrouei, Ebtesam and Alobeidli, Hamza and Alshamsi, Abdulaziz and Cappelli, Alessandro and Cojocaru, Ruxandra and Debbah, Merouane and Goffinet, Etienne and Heslow, Daniel and Launay, Julien and Malartic, Quentin and Noune, Badreddine and Pannier, Baptiste and Penedo, Guilherme.
1. **[FLAN-T5](EXTERNAL_URL_REMOVED)** (from Google AI) released in the repository [google-research/t5x](EXTERNAL_URL_REMOVED) by Hyung Won Chung, Le Hou, Shayne Longpre, Barret Zoph, Yi Tay, William Fedus, Eric Li, Xuezhi Wang, Mostafa Dehghani, Siddhartha Brahma, Albert Webson, Shixiang Shane Gu, Zhuyun Dai, Mirac Suzgun, Xinyun Chen, Aakanksha Chowdhery, Sharan Narang, Gaurav Mishra, Adams Yu, Vincent Zhao, Yanping Huang, Andrew Dai, Hongkun Yu, Slav Petrov, Ed H. Chi, Jeff Dean, Jacob Devlin, Adam Roberts, Denny Zhou, Quoc V. Le, and Jason Wei
1. **[GLPN](EXTERNAL_URL_REMOVED)** (from KAIST) released with the paper [Global-Local Path Networks for Monocular Depth Estimation with Vertical CutDepth](EXTERNAL_URL_REMOVED) by Doyeon Kim, Woonghyun Ga, Pyungwhan Ahn, Donggyu Joo, Sehwan Chun, Junmo Kim.
1. **[GPT Neo](EXTERNAL_URL_REMOVED)** (from EleutherAI) released in the repository [EleutherAI/gpt-neo](EXTERNAL_URL_REMOVED) by Sid Black, Stella Biderman, Leo Gao, Phil Wang and Connor Leahy.
1. **[GPT NeoX](EXTERNAL_URL_REMOVED)** (from EleutherAI) released with the paper [GPT-NeoX-20B: An Open-Source Autoregressive Language Model](EXTERNAL_URL_REMOVED) by Sid Black, Stella Biderman, Eric Hallahan, Quentin Anthony, Leo Gao, Laurence Golding, Horace He, Connor Leahy, Kyle McDonell, Jason Phang, Michael Pieler, USVSN Sai Prashanth, Shivanshu Purohit, Laria Reynolds, Jonathan Tow, Ben Wang, Samuel Weinbach
1. **[GPT-2](EXTERNAL_URL_REMOVED)** (from OpenAI) released with the paper [Language Models are Unsupervised Multitask Learners](EXTERNAL_URL_REMOVED) by Alec Radford*, Jeffrey Wu*, Rewon Child, David Luan, Dario Amodei** and Ilya Sutskever**.
1. **[GPT-J](EXTERNAL_URL_REMOVED)** (from EleutherAI) released in the repository [kingoflolz/mesh-transformer-jax](EXTERNAL_URL_REMOVED) by Ben Wang and Aran Komatsuzaki.
1. **[GPTBigCode](EXTERNAL_URL_REMOVED)** (from BigCode) released with the paper [SantaCoder: don't reach for the stars!](EXTERNAL_URL_REMOVED) by Loubna Ben Allal, Raymond Li, Denis Kocetkov, Chenghao Mou, Christopher Akiki, Carlos Munoz Ferrandis, Niklas Muennighoff, Mayank Mishra, Alex Gu, Manan Dey, Logesh Kumar Umapathi, Carolyn Jane Anderson, Yangtian Zi, Joel Lamy Poirier, Hailey Schoelkopf, Sergey Troshin, Dmitry Abulkhanov, Manuel Romero, Michael Lappert, Francesco De Toni, Bernardo García del Río, Qian Liu, Shamik Bose, Urvashi Bhattacharyya, Terry Yue Zhuo, Ian Yu, Paulo Villegas, Marco Zocca, Sourab Mangrulkar, David Lansky, Huu Nguyen, Danish Contractor, Luis Villa, Jia Li, Dzmitry Bahdanau, Yacine Jernite, Sean Hughes, Daniel Fried, Arjun Guha, Harm de Vries, Leandro von Werra.
1. **[HerBERT](EXTERNAL_URL_REMOVED)** (from Allegro.pl, AGH University of Science and Technology) released with the paper [KLEJ: Comprehensive Benchmark for Polish Language Understanding](EXTERNAL_URL_REMOVED) by Piotr Rybak, Robert Mroczkowski, Janusz Tracz, Ireneusz Gawlik.
1. **[Hubert](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [HuBERT: Self-Supervised Speech Representation Learning by Masked Prediction of Hidden Units](EXTERNAL_URL_REMOVED) by Wei-Ning Hsu, Benjamin Bolte, Yao-Hung Hubert Tsai, Kushal Lakhotia, Ruslan Salakhutdinov, Abdelrahman Mohamed.
1. **[LongT5](EXTERNAL_URL_REMOVED)** (from Google AI) released with the paper [LongT5: Efficient Text-To-Text Transformer for Long Sequences](EXTERNAL_URL_REMOVED) by Mandy Guo, Joshua Ainslie, David Uthus, Santiago Ontanon, Jianmo Ni, Yun-Hsuan Sung, Yinfei Yang.
1. **[LLaMA](EXTERNAL_URL_REMOVED)** (from The FAIR team of Meta AI) released with the paper [LLaMA: Open and Efficient Foundation Language Models](EXTERNAL_URL_REMOVED) by Hugo Touvron, Thibaut Lavril, Gautier Izacard, Xavier Martinet, Marie-Anne Lachaux, Timothée Lacroix, Baptiste Rozière, Naman Goyal, Eric Hambro, Faisal Azhar, Aurelien Rodriguez, Armand Joulin, Edouard Grave, Guillaume Lample.
1. **[Llama2](EXTERNAL_URL_REMOVED)** (from The FAIR team of Meta AI) released with the paper [Llama2: Open Foundation and Fine-Tuned Chat Models](EXTERNAL_URL_REMOVED) by Hugo Touvron, Louis Martin, Kevin Stone, Peter Albert, Amjad Almahairi, Yasmine Babaei, Nikolay Bashlykov, Soumya Batra, Prajjwal Bhargava, Shruti Bhosale, Dan Bikel, Lukas Blecher, Cristian Canton Ferrer, Moya Chen, Guillem Cucurull, David Esiobu, Jude Fernandes, Jeremy Fu, Wenyin Fu, Brian Fuller, Cynthia Gao, Vedanuj Goswami, Naman Goyal, Anthony Hartshorn, Saghar Hosseini, Rui Hou, Hakan Inan, Marcin Kardas, Viktor Kerkez Madian Khabsa, Isabel Kloumann, Artem Korenev, Punit Singh Koura, Marie-Anne Lachaux, Thibaut Lavril, Jenya Lee, Diana Liskovich, Yinghai Lu, Yuning Mao, Xavier Martinet, Todor Mihaylov, Pushka rMishra, Igor Molybog, Yixin Nie, Andrew Poulton, Jeremy Reizenstein, Rashi Rungta, Kalyan Saladi, Alan Schelten, Ruan Silva, Eric Michael Smith, Ranjan Subramanian, Xiaoqing EllenTan, Binh Tang, Ross Taylor, Adina Williams, Jian Xiang Kuan, Puxin Xu, Zheng Yan, Iliyan Zarov, Yuchen Zhang, Angela Fan, Melanie Kambadur, Sharan Narang, Aurelien Rodriguez, Robert Stojnic, Sergey Edunov, Thomas Scialom.
1. **[M2M100](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [Beyond English-Centric Multilingual Machine Translation](EXTERNAL_URL_REMOVED) by Angela Fan, Shruti Bhosale, Holger Schwenk, Zhiyi Ma, Ahmed El-Kishky, Siddharth Goyal, Mandeep Baines, Onur Celebi, Guillaume Wenzek, Vishrav Chaudhary, Naman Goyal, Tom Birch, Vitaliy Liptchinsky, Sergey Edunov, Edouard Grave, Michael Auli, Armand Joulin.
1. **[MarianMT](EXTERNAL_URL_REMOVED)** Machine translation models trained using [OPUS](EXTERNAL_URL_REMOVED) data by Jörg Tiedemann. The [Marian Framework](EXTERNAL_URL_REMOVED) is being developed by the Microsoft Translator Team.
1. **[mBART](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [Multilingual Denoising Pre-training for Neural Machine Translation](EXTERNAL_URL_REMOVED) by Yinhan Liu, Jiatao Gu, Naman Goyal, Xian Li, Sergey Edunov, Marjan Ghazvininejad, Mike Lewis, Luke Zettlemoyer.
1. **[mBART-50](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [Multilingual Translation with Extensible Multilingual Pretraining and Finetuning](EXTERNAL_URL_REMOVED) by Yuqing Tang, Chau Tran, Xian Li, Peng-Jen Chen, Naman Goyal, Vishrav Chaudhary, Jiatao Gu, Angela Fan.
1. **[Mistral](EXTERNAL_URL_REMOVED)** (from Mistral AI) by The [Mistral AI](EXTERNAL_URL_REMOVED) team: Albert Jiang, Alexandre Sablayrolles, Arthur Mensch, Chris Bamford, Devendra Singh Chaplot, Diego de las Casas, Florian Bressand, Gianna Lengyel, Guillaume Lample, Lélio Renard Lavaud, Lucile Saulnier, Marie-Anne Lachaux, Pierre Stock, Teven Le Scao, Thibaut Lavril, Thomas Wang, Timothée Lacroix, William El Sayed.
1. **[MMS](EXTERNAL_URL_REMOVED)** (from Facebook) released with the paper [Scaling Speech Technology to 1,000+ Languages](EXTERNAL_URL_REMOVED) by Vineel Pratap, Andros Tjandra, Bowen Shi, Paden Tomasello, Arun Babu, Sayani Kundu, Ali Elkahky, Zhaoheng Ni, Apoorv Vyas, Maryam Fazel-Zarandi, Alexei Baevski, Yossi Adi, Xiaohui Zhang, Wei-Ning Hsu, Alexis Conneau, Michael Auli.
1. **[MobileBERT](EXTERNAL_URL_REMOVED)** (from CMU/Google Brain) released with the paper [MobileBERT: a Compact Task-Agnostic BERT for Resource-Limited Devices](EXTERNAL_URL_REMOVED) by Zhiqing Sun, Hongkun Yu, Xiaodan Song, Renjie Liu, Yiming Yang, and Denny Zhou.
1. **[MobileViT](EXTERNAL_URL_REMOVED)** (from Apple) released with the paper [MobileViT: Light-weight, General-purpose, and Mobile-friendly Vision Transformer](EXTERNAL_URL_REMOVED) by Sachin Mehta and Mohammad Rastegari.
1. **[MPNet](EXTERNAL_URL_REMOVED)** (from Microsoft Research) released with the paper [MPNet: Masked and Permuted Pre-training for Language Understanding](EXTERNAL_URL_REMOVED) by Kaitao Song, Xu Tan, Tao Qin, Jianfeng Lu, Tie-Yan Liu.
1. **[MPT](EXTERNAL_URL_REMOVED)** (from MosaiML) released with the repository [llm-foundry](EXTERNAL_URL_REMOVED) by the MosaicML NLP Team.
1. **[MT5](EXTERNAL_URL_REMOVED)** (from Google AI) released with the paper [mT5: A massively multilingual pre-trained text-to-text transformer](EXTERNAL_URL_REMOVED) by Linting Xue, Noah Constant, Adam Roberts, Mihir Kale, Rami Al-Rfou, Aditya Siddhant, Aditya Barua, Colin Raffel.
1. **[NLLB](EXTERNAL_URL_REMOVED)** (from Meta) released with the paper [No Language Left Behind: Scaling Human-Centered Machine Translation](EXTERNAL_URL_REMOVED) by the NLLB team.
1. **[Nougat](EXTERNAL_URL_REMOVED)** (from Meta AI) released with the paper [Nougat: Neural Optical Understanding for Academic Documents](EXTERNAL_URL_REMOVED) by Lukas Blecher, Guillem Cucurull, Thomas Scialom, Robert Stojnic.
1. **[OPT](EXTERNAL_URL_REMOVED)** (from Meta AI) released with the paper [OPT: Open Pre-trained Transformer Language Models](EXTERNAL_URL_REMOVED) by Susan Zhang, Stephen Roller, Naman Goyal, Mikel Artetxe, Moya Chen, Shuohui Chen et al.
1. **[OWL-ViT](EXTERNAL_URL_REMOVED)** (from Google AI) released with the paper [Simple Open-Vocabulary Object Detection with Vision Transformers](EXTERNAL_URL_REMOVED) by Matthias Minderer, Alexey Gritsenko, Austin Stone, Maxim Neumann, Dirk Weissenborn, Alexey Dosovitskiy, Aravindh Mahendran, Anurag Arnab, Mostafa Dehghani, Zhuoran Shen, Xiao Wang, Xiaohua Zhai, Thomas Kipf, and Neil Houlsby.
1. **[Phi](EXTERNAL_URL_REMOVED)** (from Microsoft) released with the papers - [Textbooks Are All You Need](EXTERNAL_URL_REMOVED) by Suriya Gunasekar, Yi Zhang, Jyoti Aneja, Caio César Teodoro Mendes, Allie Del Giorno, Sivakanth Gopi, Mojan Javaheripi, Piero Kauffmann, Gustavo de Rosa, Olli Saarikivi, Adil Salim, Shital Shah, Harkirat Singh Behl, Xin Wang, Sébastien Bubeck, Ronen Eldan, Adam Tauman Kalai, Yin Tat Lee and Yuanzhi Li, [Textbooks Are All You Need II: phi-1.5 technical report](EXTERNAL_URL_REMOVED) by Yuanzhi Li, Sébastien Bubeck, Ronen Eldan, Allie Del Giorno, Suriya Gunasekar and Yin Tat Lee.
1. **[ResNet](EXTERNAL_URL_REMOVED)** (from Microsoft Research) released with the paper [Deep Residual Learning for Image Recognition](EXTERNAL_URL_REMOVED) by Kaiming He, Xiangyu Zhang, Shaoqing Ren, Jian Sun.
1. **[RoBERTa](EXTERNAL_URL_REMOVED)** (from Facebook), released together with the paper [RoBERTa: A Robustly Optimized BERT Pretraining Approach](EXTERNAL_URL_REMOVED) by Yinhan Liu, Myle Ott, Naman Goyal, Jingfei Du, Mandar Joshi, Danqi Chen, Omer Levy, Mike Lewis, Luke Zettlemoyer, Veselin Stoyanov.
1. **[RoFormer](EXTERNAL_URL_REMOVED)** (from ZhuiyiTechnology), released together with the paper [RoFormer: Enhanced Transformer with Rotary Position Embedding](EXTERNAL_URL_REMOVED) by Jianlin Su and Yu Lu and Shengfeng Pan and Bo Wen and Yunfeng Liu.
1. **[SegFormer](EXTERNAL_URL_REMOVED)** (from NVIDIA) released with the paper [SegFormer: Simple and Efficient Design for Semantic Segmentation with Transformers](EXTERNAL_URL_REMOVED) by Enze Xie, Wenhai Wang, Zhiding Yu, Anima Anandkumar, Jose M. Alvarez, Ping Luo.
1. **[Segment Anything](EXTERNAL_URL_REMOVED)** (from Meta AI) released with the paper [Segment Anything](EXTERNAL_URL_REMOVED) by Alexander Kirillov, Eric Mintun, Nikhila Ravi, Hanzi Mao, Chloe Rolland, Laura Gustafson, Tete Xiao, Spencer Whitehead, Alex Berg, Wan-Yen Lo, Piotr Dollar, Ross Girshick.
1. **[SigLIP](EXTERNAL_URL_REMOVED)** (from Google AI) released with the paper [Sigmoid Loss for Language Image Pre-Training](EXTERNAL_URL_REMOVED) by Xiaohua Zhai, Basil Mustafa, Alexander Kolesnikov, Lucas Beyer.
1. **[SpeechT5](EXTERNAL_URL_REMOVED)** (from Microsoft Research) released with the paper [SpeechT5: Unified-Modal Encoder-Decoder Pre-Training for Spoken Language Processing](EXTERNAL_URL_REMOVED) by Junyi Ao, Rui Wang, Long Zhou, Chengyi Wang, Shuo Ren, Yu Wu, Shujie Liu, Tom Ko, Qing Li, Yu Zhang, Zhihua Wei, Yao Qian, Jinyu Li, Furu Wei.
1. **[SqueezeBERT](EXTERNAL_URL_REMOVED)** (from Berkeley) released with the paper [SqueezeBERT: What can computer vision teach NLP about efficient neural networks?](EXTERNAL_URL_REMOVED) by Forrest N. Iandola, Albert E. Shaw, Ravi Krishna, and Kurt W. Keutzer.
1. **[Swin Transformer](EXTERNAL_URL_REMOVED)** (from Microsoft) released with the paper [Swin Transformer: Hierarchical Vision Transformer using Shifted Windows](EXTERNAL_URL_REMOVED) by Ze Liu, Yutong Lin, Yue Cao, Han Hu, Yixuan Wei, Zheng Zhang, Stephen Lin, Baining Guo.
1. **[Swin2SR](EXTERNAL_URL_REMOVED)** (from University of Würzburg) released with the paper [Swin2SR: SwinV2 Transformer for Compressed Image Super-Resolution and Restoration](EXTERNAL_URL_REMOVED) by Marcos V. Conde, Ui-Jin Choi, Maxime Burchi, Radu Timofte.
1. **[T5](EXTERNAL_URL_REMOVED)** (from Google AI) released with the paper [Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer](EXTERNAL_URL_REMOVED) by Colin Raffel and Noam Shazeer and Adam Roberts and Katherine Lee and Sharan Narang and Michael Matena and Yanqi Zhou and Wei Li and Peter J. Liu.
1. **[T5v1.1](EXTERNAL_URL_REMOVED)** (from Google AI) released in the repository [google-research/text-to-text-transfer-transformer](EXTERNAL_URL_REMOVED) by Colin Raffel and Noam Shazeer and Adam Roberts and Katherine Lee and Sharan Narang and Michael Matena and Yanqi Zhou and Wei Li and Peter J. Liu.
1. **[Table Transformer](EXTERNAL_URL_REMOVED)** (from Microsoft Research) released with the paper [PubTables-1M: Towards Comprehensive Table Extraction From Unstructured Documents](EXTERNAL_URL_REMOVED) by Brandon Smock, Rohith Pesala, Robin Abraham.
1. **[TrOCR](EXTERNAL_URL_REMOVED)** (from Microsoft), released together with the paper [TrOCR: Transformer-based Optical Character Recognition with Pre-trained Models](EXTERNAL_URL_REMOVED) by Minghao Li, Tengchao Lv, Lei Cui, Yijuan Lu, Dinei Florencio, Cha Zhang, Zhoujun Li, Furu Wei.
1. **[Vision Transformer (ViT)](EXTERNAL_URL_REMOVED)** (from Google AI) released with the paper [An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale](EXTERNAL_URL_REMOVED) by Alexey Dosovitskiy, Lucas Beyer, Alexander Kolesnikov, Dirk Weissenborn, Xiaohua Zhai, Thomas Unterthiner, Mostafa Dehghani, Matthias Minderer, Georg Heigold, Sylvain Gelly, Jakob Uszkoreit, Neil Houlsby.
1. **[ViTMatte](EXTERNAL_URL_REMOVED)** (from HUST-VL) released with the paper [ViTMatte: Boosting Image Matting with Pretrained Plain Vision Transformers](EXTERNAL_URL_REMOVED) by Jingfeng Yao, Xinggang Wang, Shusheng Yang, Baoyuan Wang.
1. **[VITS](EXTERNAL_URL_REMOVED)** (from Kakao Enterprise) released with the paper [Conditional Variational Autoencoder with Adversarial Learning for End-to-End Text-to-Speech](EXTERNAL_URL_REMOVED) by Jaehyeon Kim, Jungil Kong, Juhee Son.
1. **[Wav2Vec2](EXTERNAL_URL_REMOVED)** (from Facebook AI) released with the paper [wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations](EXTERNAL_URL_REMOVED) by Alexei Baevski, Henry Zhou, Abdelrahman Mohamed, Michael Auli.
1. **[WavLM](EXTERNAL_URL_REMOVED)** (from Microsoft Research) released with the paper [WavLM: Large-Scale Self-Supervised Pre-Training for Full Stack Speech Processing](EXTERNAL_URL_REMOVED) by Sanyuan Chen, Chengyi Wang, Zhengyang Chen, Yu Wu, Shujie Liu, Zhuo Chen, Jinyu Li, Naoyuki Kanda, Takuya Yoshioka, Xiong Xiao, Jian Wu, Long Zhou, Shuo Ren, Yanmin Qian, Yao Qian, Jian Wu, Michael Zeng, Furu Wei.
1. **[Whisper](EXTERNAL_URL_REMOVED)** (from OpenAI) released with the paper [Robust Speech Recognition via Large-Scale Weak Supervision](EXTERNAL_URL_REMOVED) by Alec Radford, Jong Wook Kim, Tao Xu, Greg Brockman, Christine McLeavey, Ilya Sutskever.
1. **[XLM](EXTERNAL_URL_REMOVED)** (from Facebook) released together with the paper [Cross-lingual Language Model Pretraining](EXTERNAL_URL_REMOVED) by Guillaume Lample and Alexis Conneau.
1. **[XLM-RoBERTa](EXTERNAL_URL_REMOVED)** (from Facebook AI), released together with the paper [Unsupervised Cross-lingual Representation Learning at Scale](EXTERNAL_URL_REMOVED) by Alexis Conneau*, Kartikay Khandelwal*, Naman Goyal, Vishrav Chaudhary, Guillaume Wenzek, Francisco Guzmán, Edouard Grave, Myle Ott, Luke Zettlemoyer and Veselin Stoyanov.
1. **[YOLOS](EXTERNAL_URL_REMOVED)** (from Huazhong University of Science & Technology) released with the paper [You Only Look at One Sequence: Rethinking Transformer in Vision through Object Detection](EXTERNAL_URL_REMOVED) by Yuxin Fang, Bencheng Liao, Xinggang Wang, Jiemin Fang, Jiyang Qi, Rui Wu, Jianwei Niu, Wenyu Liu.
