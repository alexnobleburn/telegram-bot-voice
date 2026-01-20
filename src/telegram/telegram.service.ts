import { Injectable } from "@nestjs/common"
import { Api, Bot, Context } from "grammy"
import { InjectBot } from "@grammyjs/nestjs"
import { ConfigService } from "@nestjs/config"
import { SpeechService } from "../services/speech.service"
import { AiService } from "../services/ai.service"

@Injectable()
export class TelegramService {
	private readonly botToken: string

	constructor(
		@InjectBot() private readonly bot: Bot<Context>,
		private readonly configService: ConfigService,
		private readonly speechService: SpeechService,
		private readonly aiService: AiService
	) {
		this.botToken = configService.get<string>("TELEGRAM_BOT_TOKEN")
	}

	async processVoiceMessage(ctx: Context) {
		const voice = ctx.msg.voice
		const duration = voice.duration

		let progressMessageID: number | undefined
		let interval: NodeJS.Timeout | undefined
		let percent = 10

		try {
			const file = await ctx.getFile()
			await ctx.reply(`Длина голосового сообщения: ${ duration } сек.`)

			const progressMessage = await ctx.reply(this.renderProgress(percent))
			progressMessageID = progressMessage.message_id

			interval = setInterval(async() => {
				if (percent < 90) {
					percent += 5
					await this.updateProgress(ctx.api, ctx.chat.id, progressMessageID, percent)
				}
			}, duration > 300 ? 3000 : 2000)

			const transcription = await this.speechService.transcribeVoice(file.file_path)

			const { cost, timestamps } = await this.aiService.generateTimestamps(transcription, duration)

			clearInterval(interval)
			await this.updateProgress(ctx.api, ctx.chat.id, progressMessageID, 100)

			await ctx.reply(`Тайм-коды:\n\n${ timestamps }`)
			await ctx.reply(cost)
		} catch (error) {
			clearInterval(interval)
			console.error("Ошибка при обработке голосового:", error.message)
			await ctx.reply("Ошибка при обработке голосового сообщения.")
		}

		console.log("Voice message duration: ", duration)
	}

	private async updateProgress(api: Api, chatID: number, messageID: number, percent: number) {
		await api.editMessageText(chatID, messageID, this.renderProgress(percent))
	}

	private renderProgress(percent: number): string {
		const totalBlocks = 10
		const filledBlockChar = "█"
		const emptyBlockChar = "░"

		const filledBlocks = Math.max(1, Math.round((percent / 100) * totalBlocks))
		const emptyBlocks = totalBlocks - filledBlocks

		return `Прогресс: [${ filledBlockChar.repeat(filledBlocks) }${ emptyBlockChar.repeat(emptyBlocks) }] ${ percent }%`
	}
}