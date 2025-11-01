// 飞书跳转回退插件 - Content Script
console.log('飞书跳转回退插件已加载');

// 存储最近一次跳转前的位置
let lastJumpPosition = 0;
let hasJumpRecord = false;

// 监听锚点点击事件
document.addEventListener('click', function(event) {
  // 检查是否为飞书文档中的特殊锚点链接
  const embedLink = event.target.closest('.embed-inline-link');
  if (embedLink) {
    // 记录跳转前的位置
    recordCurrentPosition('飞书内嵌链接');
    return;
  }
  
  // 检查点击的元素是否为标准的锚点链接（<a>标签）
  const link = event.target.closest('a[href*="#"]');
  if (link) {
    const href = link.getAttribute('href');
    
    // 检查是否为同一页面的锚点链接
    const isSamePageAnchor = href.startsWith('#') || 
                            (href.includes(window.location.hostname) && href.includes(window.location.pathname) && href.includes('#'));
    
    if (isSamePageAnchor) {
      // 记录跳转前的位置
      recordCurrentPosition('标准锚点链接');
      
      // 延迟执行跳转，确保历史记录已创建
      setTimeout(() => {
        const targetId = href.split('#')[1];
        if (targetId) {
          const targetElement = document.getElementById(targetId);
          if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
          }
        }
      }, 50);
      
      // 阻止默认行为
      event.preventDefault();
      return;
    }
  }
}, true); // 使用捕获阶段

// 记录当前位置的函数
function recordCurrentPosition(linkType) {
  // 获取当前滚动位置
  let currentPosition = 0;
  
  // 尝试查找飞书的滚动容器
  const scrollContainers = document.querySelectorAll('[style*="overflow"], [style*="scroll"]');
  for (const container of scrollContainers) {
    if (container.scrollHeight > container.clientHeight) {
      currentPosition = container.scrollTop;
      break;
    }
  }
  
  // 如果没有找到，尝试查找特定的飞书容器
  if (currentPosition === 0) {
    const feishuContainers = [
      '.bear-web-x-container',
      '.wiki-content-container',
      '.doc-content',
      '.slate-content',
      '.content-wrapper',
      '.render-wrapper',
      '.wiki-render-wrapper',
      '.wiki-content'
    ];
    
    for (const selector of feishuContainers) {
      const element = document.querySelector(selector);
      if (element && element.scrollHeight > element.clientHeight) {
        currentPosition = element.scrollTop;
        break;
      }
    }
  }
  
  // 如果仍然没有找到，使用标准方法
  if (currentPosition === 0) {
    currentPosition = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }
  
  // 保存最近一次跳转前的位置
  lastJumpPosition = currentPosition;
  hasJumpRecord = true;
  
  // 创建历史记录
  history.pushState({
    feishuAnchorBack: true,
    isJumpRecord: true,
    scrollPosition: currentPosition
  }, '', window.location.href);
  
  // 验证历史记录是否正确创建
  setTimeout(() => {
    if (history.state && history.state.feishuAnchorBack) {
      // console.log(`✅ 历史记录验证成功，状态:`, history.state);
    } else {
      // console.warn(`⚠️ 历史记录验证失败，当前状态:`, history.state);
      // 尝试重新创建历史记录
      history.replaceState({
        feishuAnchorBack: true,
        isJumpRecord: true,
        scrollPosition: currentPosition
      }, '', window.location.href);
      
      // 再次验证
      setTimeout(() => {
        if (history.state && history.state.feishuAnchorBack) {
          // console.log(`✅ 历史记录重新创建成功`);
        } else {
          console.warn(`⚠️ 历史记录重新创建失败`);
        }
      }, 50);
    }
  }, 50);
  
  console.log(`✅ 已记录${linkType}跳转前位置: ${currentPosition}px`);
}

// 监听浏览器后退按钮
window.addEventListener('popstate', function(event) {
  // 尝试从event.state获取状态
  let state = event.state;
  
  // 如果event.state为空或不是我们的状态，尝试从history.state获取
  if (!state || !state.feishuAnchorBack) {
    state = history.state;
  }
  
  // 检查是否是我们添加的历史记录
  if (state && state.feishuAnchorBack && state.isJumpRecord) {
    // 从历史记录状态中获取滚动位置
    const position = state.scrollPosition;
    
    if (position !== undefined && position !== null) {
      console.log(`🔙 检测到后退操作，恢复位置: ${position}px`);
      // 恢复到跳转前的位置
      restorePosition(position);
    } else {
      console.log('⚠️ 没有找到滚动位置信息');
    }
  }
});

// 恢复滚动位置的函数
function restorePosition(position) {
  // 尝试查找飞书的滚动容器并恢复滚动位置
  let containerFound = false;
  
  // 尝试查找带滚动样式的容器
  const scrollContainers = document.querySelectorAll('[style*="overflow"], [style*="scroll"]');
  
  // 检查每个可能的滚动容器
  for (const container of scrollContainers) {
    if (container.scrollHeight > container.clientHeight) {
      container.scrollTo({
        top: position,
        behavior: 'smooth'
      });
      containerFound = true;
      break;
    }
  }
  
  // 如果没有找到，尝试查找特定的飞书容器
  if (!containerFound) {
    const feishuContainers = [
      '.bear-web-x-container',
      '.wiki-content-container',
      '.doc-content',
      '.slate-content',
      '.content-wrapper',
      '.render-wrapper',
      '.wiki-render-wrapper',
      '.wiki-content'
    ];
    
    for (const selector of feishuContainers) {
      const element = document.querySelector(selector);
      if (element && element.scrollHeight > element.clientHeight) {
        element.scrollTo({
          top: position,
          behavior: 'smooth'
        });
        containerFound = true;
        break;
      }
    }
  }
  
  // 如果仍然没有找到合适的容器，尝试标准方法
  if (!containerFound) {
    window.scrollTo({
      top: position,
      behavior: 'smooth'
    });
  }
  
  console.log(`✅ 已恢复位置: ${position}px`);
  
  // 验证位置是否正确恢复
  setTimeout(() => {
    let currentPosition = 0;
    
    // 再次检查当前滚动位置
    for (const container of scrollContainers) {
      if (container.scrollHeight > container.clientHeight) {
        currentPosition = container.scrollTop;
        break;
      }
    }
    
    if (currentPosition === 0) {
      for (const selector of ['.bear-web-x-container', '.wiki-content-container']) {
        const element = document.querySelector(selector);
        if (element && element.scrollHeight > element.clientHeight) {
          currentPosition = element.scrollTop;
          break;
        }
      }
    }
    
    if (currentPosition === 0) {
      currentPosition = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    }
    
    // 只有当位置恢复不准确时才显示警告
    if (Math.abs(currentPosition - position) > 50) {
      console.log(`⚠️ 位置恢复可能不准确，期望: ${position}px，实际: ${currentPosition}px`);
    }
  }, 300);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
  console.log('🚀 飞书跳转回退插件初始化完成');
  
  // 添加测试函数到全局作用域，方便调试
  window.testFeishuAnchorBack = function() {
    console.log('🧪 测试飞书跳转回退功能');
    
    // 获取当前滚动位置
    let currentPosition = 0;
    
    // 尝试查找飞书的滚动容器
    const scrollContainers = document.querySelectorAll('[style*="overflow"], [style*="scroll"]');
    for (const container of scrollContainers) {
      if (container.scrollHeight > container.clientHeight) {
        currentPosition = container.scrollTop;
        break;
      }
    }
    
    // 如果没有找到，使用标准方法
    if (currentPosition === 0) {
      currentPosition = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    }
    
    // 保存位置并创建历史记录
    lastJumpPosition = currentPosition;
    hasJumpRecord = true;
    
    history.pushState({
      feishuAnchorBack: true,
      isJumpRecord: true,
      scrollPosition: currentPosition
    }, '', window.location.href);
    
    console.log(`✅ 测试历史记录已创建，位置: ${currentPosition}px`);
    console.log('👆 请点击浏览器后退按钮测试功能');
  };
  
  console.log('💡 使用 testFeishuAnchorBack() 来测试功能');
});