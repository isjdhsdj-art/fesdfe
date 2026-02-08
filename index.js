/* حقوق البرمجة: مطورين العرب */

const { Client, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');

const transcript = require('discord-html-transcripts');

const config = require('./config.json');

const client = new Client({ intents: [3276799] });

let ticketSettings = {}; 

let globalSetup = {};

client.on('ready', () => console.log(`✅ المتصل: ${client.user.tag} | مطورين العرب`));

client.on('interactionCreate', async interaction => {

    if (!interaction.isChatInputCommand()) return;

    // حماية الأوامر للمالك فقط - مطورين العرب

    if (interaction.commandName === 'setup' || interaction.commandName === 'add') {

        if (interaction.user.id !== config.ownerID) {

            return interaction.reply({ content: "عذراً، هذا الأمر للمالك فقط | مطورين العرب", ephemeral: true });

        }

    }

    if (interaction.commandName === 'setup') {

        globalSetup = {

            color: interaction.options.getString('color'),

            alertT: interaction.options.getString('alert_title'),

            alertD: interaction.options.getString('alert_desc'),

            thumb: interaction.options.getAttachment('thumbnail').url,

            chanId: interaction.options.getChannel('channel').id

        };

        const embed = new EmbedBuilder()

            .setTitle(interaction.options.getString('title'))

            .setDescription(interaction.options.getString('description').replace(/\\n/g, '\n'))

            .setThumbnail(globalSetup.thumb)

            .setColor(globalSetup.color.startsWith('#') ? globalSetup.color : `#${globalSetup.color}`)

            .setFooter({ text: 'برمجة مطورين العرب' });

        

        const msg = await interaction.options.getChannel('channel').send({ embeds: [embed] });

        globalSetup.msgId = msg.id;

        return interaction.reply({ content: "تمت الواجهة بنجاح | مطورين العرب", ephemeral: true });

    }

    if (interaction.commandName === 'add') {

        const id = `btn_${Date.now()}`;

        ticketSettings[id] = {

            name: interaction.options.getString('button_name'),

            aEmoji: interaction.options.getString('alert_emoji'),

            dEmoji: interaction.options.getString('delete_emoji'),

            role: interaction.options.getRole('staff_role').id,

            msg: interaction.options.getString('welcome_msg'),

            cat: interaction.options.getChannel('category').id,

            log: interaction.options.getChannel('log_channel').id,

            qs: [interaction.options.getString('q1'), interaction.options.getString('q2'), interaction.options.getString('q3')].filter(x => x)

        };

        const channel = client.channels.cache.get(globalSetup.chanId);

        const message = await channel.messages.fetch(globalSetup.msgId);

        let rows = message.components.map(r => ActionRowBuilder.from(r));

        if (rows.length === 0 || rows[rows.length-1].components.length >= 5) rows.push(new ActionRowBuilder());

        

        rows[rows.length-1].addComponents(

            new ButtonBuilder().setCustomId(id).setLabel(ticketSettings[id].name)

                .setEmoji(interaction.options.getString('emoji')).setStyle(parseInt(interaction.options.getString('color_button')))

        );

        await message.edit({ components: rows });

        return interaction.reply({ content: "تم إضافة القسم | مطورين العرب", ephemeral: true });

    }

});

client.on('interactionCreate', async interaction => {

    // فتح المودال (الأسئلة)

    if (interaction.isButton() && interaction.customId.startsWith('btn_')) {

        const set = ticketSettings[interaction.customId];

        const modal = new ModalBuilder().setCustomId(`mod_${interaction.customId}`).setTitle(set.name);

        set.qs.forEach((q, i) => {

            modal.addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId(`q_${i}`).setLabel(q).setStyle(TextInputStyle.Paragraph).setRequired(true)));

        });

        await interaction.showModal(modal);

    }

    // إنشاء التذكرة

    if (interaction.isModalSubmit() && interaction.customId.startsWith('mod_btn_')) {

        await interaction.deferReply({ ephemeral: true });

        const btnId = interaction.customId.replace('mod_', '');

        const set = ticketSettings[btnId];

        

        const channel = await interaction.guild.channels.create({

            name: `ticket-${interaction.user.username}`,

            parent: set.cat,

            permissionOverwrites: [

                { id: interaction.guild.id, deny: ['ViewChannel'] },

                { id: interaction.user.id, allow: ['ViewChannel', 'SendMessages'] },

                { id: set.role, allow: ['ViewChannel', 'SendMessages'] }

            ]

        });

        const ticketEmbed = new EmbedBuilder()

            .setAuthor({ name: `بيانات التذكرة`, iconURL: interaction.user.displayAvatarURL() })

            .setColor(globalSetup.color || '#2f3136')

            .setDescription(`صاحب التذكرة: ${interaction.user}\n\n${set.msg}`)

            .setFooter({ text: 'مطورين العرب' });

        set.qs.forEach((q, i) => {

            ticketEmbed.addFields({ name: q, value: `\`\`\`${interaction.fields.getTextInputValue(`q_${i}`)}\`\`\`` });

        });

        const row = new ActionRowBuilder().addComponents(

            new ButtonBuilder().setCustomId(`alert_${interaction.user.id}`).setStyle(ButtonStyle.Primary).setEmoji(set.aEmoji),

            new ButtonBuilder().setCustomId(`close_req_${set.role}`).setStyle(ButtonStyle.Danger).setEmoji(set.dEmoji)

        );

        await channel.send({ content: `${interaction.user} | <@&${set.role}>`, embeds: [ticketEmbed], components: [row] });

        await interaction.editReply(`تم فتح تذكرتك: ${channel} | مطورين العرب`);

    }

    // زر الحذف (يطلب رقم الطلب يدوياً)

    if (interaction.isButton() && interaction.customId.startsWith('close_req_')) {

        const roleId = interaction.customId.split('_')[2];

        if (interaction.user.id === config.ownerID || interaction.member.roles.cache.has(roleId)) {

            const modal = new ModalBuilder().setCustomId(`final_close_${roleId}`).setTitle('إغلاق التذكرة | مطورين العرب');

            const input = new TextInputBuilder().setCustomId('admin_order_id').setLabel('أدخل رقم الطلب المحدد').setStyle(TextInputStyle.Short).setRequired(true);

            modal.addComponents(new ActionRowBuilder().addComponents(input));

            await interaction.showModal(modal);

        } else {

            return interaction.reply({ content: "صلاحية الإدارة فقط | مطورين العرب", ephemeral: true });

        }

    }

    // تنفيذ الإغلاق وإرسال اللوق بدون إيموجيات

    if (interaction.isModalSubmit() && interaction.customId.startsWith('final_close_')) {

        const roleId = interaction.customId.split('_')[2];

        const adminOrderId = interaction.fields.getTextInputValue('admin_order_id');

        await interaction.reply("جاري الحذف وحفظ البيانات... | مطورين العرب");

        const attachment = await transcript.createTranscript(interaction.channel, {

            limit: -1,

            fileName: `ticket-${adminOrderId}.html`,

            poweredBy: false

        });

        const set = Object.values(ticketSettings).find(s => s.role === roleId);

        const logChannel = client.channels.cache.get(set?.log);

        

        if (logChannel) {

            const logEmbed = new EmbedBuilder()

                .setTitle('سجل إغلاق تذكرة')

                .addFields(

                    { name: 'أغلق بواسطة:', value: `${interaction.user.tag}`, inline: true },

                    { name: 'رقم الطلب:', value: `${adminOrderId}`, inline: true }

                )

                .setColor('#ff0000')

                .setTimestamp()

                .setFooter({ text: 'برمجة مطورين العرب' });

            await logChannel.send({ embeds: [logEmbed], files: [attachment] });

        }

        setTimeout(() => interaction.channel.delete().catch(() => {}), 2000);

    }

    // زر النداء

    if (interaction.isButton() && interaction.customId.startsWith('alert_')) {

        const userId = interaction.customId.split('_')[1];

        const user = await client.users.fetch(userId);

        user.send({ content: `تنبيه: بخصوص تذكرتك في سيرفر ${interaction.guild.name} | مطورين العرب` }).then(() => {

            interaction.reply({ content: `تم نداء العضو بنجاح | مطورين العرب` });

        }).catch(() => interaction.reply({ content: "الخاص مغلق | مطورين العرب", ephemeral: true }));

    }

});

client.login(config.token);

