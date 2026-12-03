// ============================================================================
// App.tsx —— 一个最小可运行的「聊天界面」组件，用来练习 React 的核心概念
// ----------------------------------------------------------------------------
// 本文件涉及的知识点（复习时可按顺序对照）：
//   1. TypeScript 类型别名（type）描述数据结构
//   2. 数组 + 对象构成的「数据源」（现在只作 useState 的初始值）
//   3. 函数式组件（function Component() { ... }）与 JSX 语法
//   4. 组件的 props：父组件把数据传进子组件（含「回调函数」这种特殊 props）
//   5. 列表渲染：用 map() 把数组映射成一组 JSX 元素
//   6. 列表渲染必须有的 key
//   7. 条件渲染 / 三元表达式 / 派生值（disabled 由状态现场计算）
//   8. useState：给组件添加「会变化的状态」（组件自己的数据）
//   9. 受控组件：value + onChange 让 React 接管输入框的值（含 label 的可访问性写法）
//  10. 状态提升：多个组件共享同一份数据时，把状态放到最近的公共父组件
//  11. 事件处理：onClick 绑定处理函数 + 「提前 return」守卫写法
//  12. 不可变更新：setXxx(prev => [...prev, newItem])，永远创建新数组而不是 push
//  13. 组件的组合：一个大页面由多个小组件拼装而成
// ============================================================================

// 【知识点 8】useState 是 React 官方提供的一个 Hook（钩子函数）。
// Hook 只能写在组件函数的「最顶层」：不能放进 if、for、回调里，否则 React 无法稳定地对应状态。
import { useState } from 'react'

// 【知识点 1】TypeScript 的 type 关键字：定义一个「类型别名」。
// 它本身不会生成任何运行时代码，只在编译期帮你检查数据格式。
// 这里把「一条聊天消息」的形状描述出来：必须有 id / role / content 三个字段。
// 注意 role 用的是字面量联合类型 'user' | 'assistant'，
// 意思是 role 只能是这两个字符串之一，写错（比如 'system'）会直接报类型错误。
type Message = {
  id: string // 唯一标识，React 渲染列表时需要它来区分每一条消息
  role: 'user' | 'assistant' // 消息的发送方：用户 or AI 助手
  content: string // 消息正文
}

// 【知识点 2】声明一个 Message 类型的数组，作为示例数据。
// 现在它只承担一个角色：作为 ChatPage 里 useState 的「初始值」。
// 真实项目里这些数据通常来自接口请求，这里为了先跑通界面而写死。
const sampleMessages: Message[] = [
  { id: 'm1', role: 'user', content: '帮我总结今天的待办。' },
  { id: 'm2', role: 'assistant', content: '今天的待办是完成 React 第一课。' },
  { id: 'm3', role: 'assistant', content: '推进今日的学习任务。' },
]

// 【知识点 3】函数式组件 MessageList。
// - 组件本质就是一个「返回 JSX 的普通函数」，函数名必须大写开头（React 靠大小写区分组件和原生标签）。
// - 参数是一个对象，里面装着父组件传下来的 props。
// - { messages }: { messages: Message[] } 是 TypeScript 的「解构 + 类型注解」写法：
//   解构出 messages 字段，并声明它的类型必须是 Message 数组。
// - 这样 MessageList 不关心数据从哪来，只负责「拿到 messages 就画出来」，方便复用。
// - 它是「展示组件」：只读 props、不持有状态，所以消息列表怎么变它都不用改。
function MessageList({ messages }: { messages: Message[] }) {
  // 返回 JSX。JSX 看起来像 HTML，其实是 JavaScript 语法糖，最终会被编译成函数调用。
  // 注意：JSX 里只能有一个根元素（这里的根是 <ul>）。
  return (
    <ul>
      {/*
        【知识点 5】列表渲染：用花括号 {} 在 JSX 中嵌入 JavaScript 表达式。
        messages.map(...) 会把「消息数组」转换成「JSX 元素数组」，React 会依次渲染它们。
        箭头函数 (message) => (...) 对每条消息做一次转换，返回一个 <li>。
      */}
      {messages.map((message) => (
        // 【知识点 6】key 是 React 列表渲染的特殊属性（不会出现在真实 DOM 上）。
        // React 用它来识别「哪一项是哪一个」，从而高效地增删改。
        // 最佳实践是用数据自带的稳定唯一值（这里是 id），不要用数组下标。
        <li key={message.id}>
          {/*
            【知识点 7】条件渲染：三元表达式 message.role === 'user' ? '你' : 'Agent'
            等于「如果是 user 就显示『你』，否则显示『Agent』」。
            {' · '} 这种写法是因为 JSX 里直接写空格/特殊符号容易被忽略，
            用字符串表达式可以保证这个分隔符一定被渲染出来。
          */}
          <strong>{message.role === 'user' ? '你' : 'Agent'}</strong>
          {' · '}
          {message.content}
        </li>
      ))}
    </ul>
  )
}

// ---------------------------------------------------------------------------
// 【知识点 10】状态提升的第一半：Composer 通过「回调 props」把数据交给父组件。
// Composer 自己不知道消息列表的存在，它只有一个职责：
// 「用户点了发送 → 把输入框里的文字交给 onSend 回调 → 清空输入框」。
// props 不仅能传数据（如 messages），也能传函数——这是子组件向父组件
// 「反向传数据」的唯一正规途径（React 的数据流是单向的：父 → 子）。
// onSend 的类型 (content: string) => void 表示：接收一个字符串，没有返回值。
// ---------------------------------------------------------------------------
function Composer({ onSend }: { onSend: (content: string) => void }) {
  // 【知识点 8】useState 的用法：const [当前值, 修改函数] = useState(初始值)
  // - text 就是「当前值」，只能在渲染时读取，不能直接写 text = 'xxx'（那样 React 不会重新渲染）。
  // - setText 是「修改函数」，调用它 → React 更新状态 → 重新执行 Composer 函数 → 界面刷新。
  // - useState('') 表示初始值为空字符串；TypeScript 会自动把类型推断成 string。
  const [text, setText] = useState('')

  // 【知识点 11】事件处理函数：按钮的 onClick 绑定它。
  // 定义成具名函数（而不是直接内联在 onClick 里）的好处：
  // 逻辑多了以后代码可读、可测试，也方便在 <button> 处一眼看出「点了会执行什么」。
  function handleSend() {
    // 【知识点 11】「提前 return」守卫（guard clause）：
    // 先处理不合法的情况（去掉首尾空格后为空），直接 return 结束函数；
    // 剩下的代码就不需要层层嵌套的 if/else。trim() 能挡住「只按了空格」的情况。
    const content = text.trim()
    if (content === '') return

    // 【知识点 10】把消息内容交给父组件（通过 props 里的回调）。
    // 注意这里交出去的是「处理过的内容」，父组件完全不需要关心 trim 这件事。
    onSend(content)

    // 清空输入框：调 setText 触发重渲染，受控的 <input> 会自动跟着变回空。
    setText('')
  }

  return (
    <div>
      {/*
        【知识点 9】可访问性（a11y）的标准写法：
        <label htmlFor="id"> 会和 id 相同的 <input> 关联起来，
        点击文字也能聚焦输入框，读屏软件也能正确播报。
        注意 JSX 里用的是 htmlFor 而不是 HTML 的 for（for 是 JS 保留字）。
      */}
      <label htmlFor="chat-message">消息</label>
      {/*
        【知识点 9】受控组件：把输入框的「值」交给 React 状态托管。
        - value={text}：输入框显示的内容永远等于状态 text（单一数据源）。
        - onChange={...}：用户每敲一个字符就触发一次，event.target.value 是输入框最新的值，
          我们把它写回状态；状态变了 → 组件重渲染 → value 更新 → 你会看到新字符。
        - 两个属性必须成对出现：只写 value 不写 onChange，输入框会变成「只读」且报警告。
      */}
      <input
        id="chat-message"
        type="text"
        placeholder="输入消息"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {/*
        【知识点 7 延伸】派生值：disabled 不单独存一个状态，而是由 text 现场算出来。
        - text.trim() === '' 表示「去掉首尾空格后是否为空」。
        - 记忆点：能用已有状态算出来的东西，就不要再塞进 useState（否则容易出现数据不同步的 bug）。
        - 每次输入都会触发重渲染，这行表达式重新求值，按钮实时在「可点 / 不可点」之间切换。

        【知识点 11】onClick={handleSend}：注意没有写括号！
        - 写 onClick={handleSend} —— 传入函数本身，点击时才调用（正确）。
        - 写 onClick={handleSend()} —— 渲染时立即执行一次（错误），还会导致每次渲染都发送。
      */}
      <button
        type="button"
        disabled={text.trim() === ''}
        onClick={handleSend}
      >
        发送
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 【知识点 10】状态提升的第二半：ChatPage 是「唯一的真相来源」。
// messages 这个状态现在住在父组件里——因为 MessageList 要「读」它，
// Composer 要「写」它。两个子组件要共享一份数据时，就把状态放到它们
// 最近的公共父组件，再通过 props 往下分发：
//   ChatPage (useState 持有 messages)
//     ├─ MessageList  ← messages（只读）
//     └─ Composer     ← onSend 回调（用来往列表里追加消息）
// ---------------------------------------------------------------------------
// 【知识点 13】页面级组件：负责「组合」而不是「做事」。
// - export default 表示这是本文件的默认导出，其他文件可以 import ChatPage from './App'
export default function ChatPage() {
  // 【知识点 8】useState 的泛型写法：useState<Message[]>(sampleMessages)
  // - <Message[]> 显式告诉 TypeScript「这个状态是 Message 数组」；
  //   不写的话也能从初始值推断出来，但显式写出来更稳、更易读。
  // - sampleMessages 只在「第一次渲染」时生效，之后的 setMessages 不会重置回它。
  const [messages, setMessages] = useState<Message[]>(sampleMessages)

  // 【知识点 10】这个函数会被当作 props 传给 Composer 的 onSend。
  // Composer 调 onSend(content) 时，实际执行的就是这里的 addMessage——
  // 这样「往列表加一条消息」的逻辑就集中在父组件，子组件保持简单。
  function addMessage(content: string) {
    // 组装一条新消息。role 固定为 'user'（发消息的永远是用户）。
    // 【知识点 12】crypto.randomUUID() 是浏览器内置 API，生成一个
    // 随机唯一 id（如 "3f8a...-...-..."），满足「稳定唯一 key」的要求。
    // 在 Node 20+ 与所有现代浏览器里都可直接使用。
    const message: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    }

    // 【知识点 12】不可变更新（immutability）——React 状态更新的铁律：
    // - setMessages((previousMessages) => [...previousMessages, message])
    //   展开旧数组 [...] 创建一个「新数组」，再把新消息追加到末尾。
    // - 为什么不直接 messages.push(message) 后 setMessages(messages)？
    //   ① push 是原地修改，数组的引用没变，React 可能认为「没变化」而跳过重渲染；
    //   ② React 依赖「新引用 = 有变化」来决定是否重新渲染。
    // - 函数式写法 prev => ... 拿到的一定是「最新的旧值」，
    //   能避免连续多次 set 时用到过期数据（竞态问题）。
    setMessages((previousMessages) => [...previousMessages, message])
  }

  return (
    <main>
      {/* <main> 是语义化标签，表示页面主要内容区域 */}
      <h1>Agent 聊天</h1>

      {/* 【知识点 4】props 传值（父 → 子）：把状态 messages 交给展示组件。
          列表数据的来源从最初的常量 sampleMessages 换成了 useState，
          但 MessageList 一行没改——这就是「props 接口」的好处。 */}
      <MessageList messages={messages} />

      {/* 【知识点 4 + 10】回调 props（子 → 父）：把「加消息」的能力借给子组件。
          用户在 Composer 里点发送 → Composer 调 onSend → 实际执行 addMessage
          → setMessages 更新状态 → ChatPage 重渲染 → MessageList 显示新消息。
          整条数据流：Composer(输入) → ChatPage(状态) → MessageList(展示)。 */}
      <Composer onSend={addMessage} />
    </main>
  )
}
