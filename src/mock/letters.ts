import type { Letter } from '../types';

export const lettersData: Letter[] = [
  {
    id: 'l1',
    recipient: 'future-self',
    recipientLabel: '未来的自己',
    title: '给一年后的我',
    content: '你好呀，一年后的自己。不知道你现在过得怎么样？希望你已经找到了内心的平静，也希望你还保留着对生活的热爱。不管发生什么，都要记得好好照顾自己。',
    sealedAt: '2026年1月1日 封存',
    openAt: '2027年1月1日 开启',
    status: 'waiting',
  },
  {
    id: 'l2',
    recipient: 'stranger',
    recipientLabel: '陌生人',
    title: '给有缘看到这封信的你',
    content: '嗨，陌生人。如果你看到了这封信，说明我们之间有某种奇妙的缘分。写这封信的时候，我正在经历一段很难的日子，但我相信一切都会好起来的。希望你也是。',
    sealedAt: '2026年3月15日 封存',
    openAt: '已随机送达',
    status: 'opened',
  },
  {
    id: 'l3',
    recipient: 'specific-person',
    recipientLabel: '特定的人',
    title: '给好久不见的老朋友',
    content: '最近好吗？我们好像有很久没联系了。不是不想念，只是不知道从何说起。希望你一切都好，有空的话，一起喝杯咖啡吧。',
    sealedAt: '2026年5月20日 封存',
    openAt: '2026年12月25日 开启',
    status: 'waiting',
  },
];
