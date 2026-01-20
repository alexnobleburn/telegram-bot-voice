import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { OPENAI_API, TELEGRAM_API } from "../constants"
import axios from "axios"
import * as FormData from "form-data"

@Injectable()
export class SpeechService {
	private readonly botToken: string
	private readonly openaiApiKey: string

	constructor(private readonly configService: ConfigService) {
		this.botToken = configService.get<string>("TELEGRAM_BOT_TOKEN")
		this.openaiApiKey = configService.get<string>("OPENAI_API_KEY")
	}

	async transcribeVoice(filePath: string): Promise<string> {
		const fileUrl = `${ TELEGRAM_API }/file/bot${ this.botToken }/${ filePath }`
		const fileResponse = await axios.get(fileUrl, {
			responseType: "stream"
		})

		const formData = new FormData()
		formData.append("file", fileResponse.data, { filename: "audio.ogg" })
		formData.append("model", "whisper-1")

		const response = await axios.post<{ text: string }>(`${ OPENAI_API }/audio/transcriptions`,
			formData, {
				headers: {
					Authorization: `Bearer ${ this.openaiApiKey }`,
					...formData.getHeaders()
				}
			})

		return response.data.text
	}
}