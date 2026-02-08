/* حقوق البرمجة: مطورين العرب */

const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const config = require('./config.json');

const commands = [

    new SlashCommandBuilder()

        .setName('setup')

        .setDescription('إعداد الواجهة - مطورين العرب')

        .addChannelOption(o => o.setName('channel').setDescription('قناة الواجهة').setRequired(true))

        .addStringOption(o => o.setName('title').setDescription('العنوان').setRequired(true))

        .addStringOption(o => o.setName('description').setDescription('الوصف').setRequired(true))

        .addStringOption(o => o.setName('color').setDescription('لون الإمبيد').setRequired(true))

        .addAttachmentOption(o => o.setName('thumbnail').setDescription('الشعار').setRequired(true))

        .addStringOption(o => o.setName('alert_title').setDescription('عنوان التنبيه').setRequired(true))

        .addStringOption(o => o.setName('alert_desc').setDescription('نص التنبيه').setRequired(true)),

    new SlashCommandBuilder()

        .setName('add')

        .setDescription('إضافة قسم - مطورين العرب')

        .addStringOption(o => o.setName('button_name').setDescription('اسم الزر').setRequired(true))

        .addStringOption(o => o.setName('color_button').setDescription('لون الزر').setRequired(true)

            .addChoices({ name: 'أحمر', value: '4' }, { name: 'أخضر', value: '3' }, { name: 'أزرق', value: '1' }, { name: 'رمادي', value: '2' }))

        .addStringOption(o => o.setName('emoji').setDescription('إيموجي الزر الخارجي').setRequired(true))

        .addStringOption(o => o.setName('alert_emoji').setDescription('إيموجي زر النداء').setRequired(true))

        .addStringOption(o => o.setName('delete_emoji').setDescription('إيموجي زر الحذف').setRequired(true))

        .addRoleOption(o => o.setName('staff_role').setDescription('الرتبة').setRequired(true))

        .addStringOption(o => o.setName('welcome_msg').setDescription('رسالة الترحيب').setRequired(true))

        .addChannelOption(o => o.setName('category').setDescription('الكانجو').setRequired(true))

        .addChannelOption(o => o.setName('log_channel').setDescription('روم اللوق').setRequired(true))

        .addStringOption(o => o.setName('q1').setDescription('سؤال 1').setRequired(true))

        .addStringOption(o => o.setName('q2').setDescription('سؤال 2'))

        .addStringOption(o => o.setName('q3').setDescription('سؤال 3'))

].map(c => c.toJSON());

const rest = new REST({ version: '10' }).setToken(config.token);

(async () => {

    try {

        console.log('⏳ جاري تسجيل الأوامر... مطورين العرب');

        await rest.put(Routes.applicationCommands(config.clientID), { body: commands });

        console.log('✅ تم تسجيل الأوامر بنجاح! | مطورين العرب');

    } catch (e) { console.error(e); }

})();

