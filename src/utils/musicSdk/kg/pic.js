import { httpFetch } from '../../request'
import { formatKgImg } from './util'

export default {
  getPic(songInfo) {
    const requestObj = httpFetch(
      'http://media.store.kugou.com/v1/get_res_privilege',
      {
        method: 'POST',
        headers: {
          'KG-RC': 1,
          'KG-THash': 'expand_search_manager.cpp:852736169:451',
          'User-Agent': 'KuGou2012-9020-ExpandSearchManager',
        },
        body: {
          appid: 1001,
          area_code: '1',
          behavior: 'play',
          clientver: '9020',
          need_hash_offset: 1,
          relate: 1,
          resource: [
            {
              // 修复歌曲ID存储变更导致图片获取失败的问题
              // 旧数据只有 32 位 songmid，没有 audioId 字段，需回退到 songmid，避免 split 抛异常
              album_audio_id: songInfo.songmid.length == 32
                ? (songInfo.audioId ? String(songInfo.audioId).split('_')[0] : songInfo.songmid)
                : songInfo.songmid,
              album_id: songInfo.albumId,
              hash: songInfo.hash,
              id: 0,
              name: `${songInfo.singer} - ${songInfo.name}.mp3`,
              type: 'audio',
            },
          ],
          token: '',
          userid: 2626431536,
          vip: 1,
        },
      },
    )
    return requestObj.promise.then(({ body }) => {
      if (body.error_code !== 0) return Promise.reject(new Error('图片获取失败'))
      let info = body.data?.[0]?.info
      if (!info) return Promise.reject(new Error('图片获取失败'))
      // image 带 {size} 占位符，未替换会返回默认黑胶图；imgsize 可能缺失，缺失时用默认尺寸兜底
      const img = formatKgImg(info.image, info.imgsize?.[0] ?? 480)
      if (!img) return Promise.reject(new Error('Pic get failed'))
      return img
    })
  },
}
