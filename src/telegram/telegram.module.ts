import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { NestjsGrammyModule } from "@grammyjs/nestjs"
import { TelegramUpdate } from "./telegram.update"
import { TelegramService } from "./telegram.service"
import { SpeechService } from "../services/speech.service"
import { AiService } from "../services/ai.service"

@Module({
	imports: [ConfigModule, NestjsGrammyModule.forRootAsync({
		imports: [ConfigModule],
		inject: [ConfigService],
		useFactory: async(configService: ConfigService) => ({
			token: configService.get<string>("TELEGRAM_BOT_TOKEN")
		})
	})],
	providers: [TelegramUpdate, TelegramService, SpeechService, AiService]
})
export class TelegramModule {
}