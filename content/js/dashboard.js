/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.63636363636364, "KoPercent": 1.3636363636363635};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7953216374269005, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.09090909090909091, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ecd84c06-fcbf-4cdd-8fa3-ddfadff956af"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d9a6cc9b-4c71-4b59-8141-76635fc3936e"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6c1fc48f-df4d-46db-b547-552ccad49dc6"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/7a7a4be9-3cc0-4eb0-ad9e-7e4fc3a716ed"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=21963c6e-a7a8-4716-86ea-7d855968a84b"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8641aadf-28dc-4c5a-8a64-a64f10b14f76"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.14285714285714285, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f861d12e-d5b1-4deb-a78f-5296f7a97811"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=10cdd012-6b60-49a4-a2d1-0b27d8434924"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8dce43cd-7201-4292-8e88-57fb996643e8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8ea52df9-bfc2-44e5-ac53-f6fc986cddce"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=761b29fb-ea02-40bf-9724-aafbf74c3074"], "isController": false}, {"data": [0.6764705882352942, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2857142857142857, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f17f3923-b9c1-4e71-befb-08b6b444070a"], "isController": false}, {"data": [0.4166666666666667, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/dd6ccf72-8b16-4980-af19-4282d5cd6a0d"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/7672ae04-5f6a-4e3d-802c-6bdc6b63edae"], "isController": false}, {"data": [0.8823529411764706, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.42727272727272725, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/886c9c86-b27d-41c1-a5be-b95c22422cc0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8ea52df9-bfc2-44e5-ac53-f6fc986cddce"], "isController": false}, {"data": [0.4166666666666667, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ecd84c06-fcbf-4cdd-8fa3-ddfadff956af"], "isController": false}, {"data": [0.4523809523809524, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/10cdd012-6b60-49a4-a2d1-0b27d8434924"], "isController": false}, {"data": [0.3387096774193548, 500, 1500, "addBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d9a6cc9b-4c71-4b59-8141-76635fc3936e"], "isController": false}, {"data": [0.990909090909091, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0d2b9f15-d9a8-4308-8d73-446374e3befa"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.946927374301676, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/21963c6e-a7a8-4716-86ea-7d855968a84b"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7a7a4be9-3cc0-4eb0-ad9e-7e4fc3a716ed"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8888888888888888, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8641aadf-28dc-4c5a-8a64-a64f10b14f76"], "isController": false}, {"data": [0.8611111111111112, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/8dce43cd-7201-4292-8e88-57fb996643e8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f17f3923-b9c1-4e71-befb-08b6b444070a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=dd6ccf72-8b16-4980-af19-4282d5cd6a0d"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f861d12e-d5b1-4deb-a78f-5296f7a97811"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7672ae04-5f6a-4e3d-802c-6bdc6b63edae"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/761b29fb-ea02-40bf-9724-aafbf74c3074"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1320, 18, 1.3636363636363635, 348.987878787879, 108, 1949, 123.0, 896.7000000000003, 1100.9, 1469.1599999999999, 5.189719637191418, 699.4911288844265, 3.794053335672639], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 55, 0, 0.0, 1730.7818181818175, 1340, 2411, 1773.0, 2039.8, 2094.2, 2411.0, 0.24868086106878512, 299.2466259235103, 1.2227618510559894], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/ecd84c06-fcbf-4cdd-8fa3-ddfadff956af", 3, 0, 0.0, 336.3333333333333, 214, 490, 305.0, 490.0, 490.0, 490.0, 0.02994968452998962, 0.024967819687924286, 0.019206015144557144], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d9a6cc9b-4c71-4b59-8141-76635fc3936e", 3, 0, 0.0, 498.0, 211, 1026, 257.0, 1026.0, 1026.0, 1026.0, 0.0265717170643567, 0.02684850578377708, 0.017039805539317283], "isController": false}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 509.2857142857142, 118, 796, 505.5, 735.5, 796.0, 796.0, 0.07448353647831199, 0.01406437871420135, 0.05037094630003032], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 509.2857142857142, 118, 796, 505.5, 735.5, 796.0, 796.0, 0.07455969835276323, 0.014078760005645233, 0.05042245225516459], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 148.73333333333335, 108, 449, 111.0, 383.00000000000006, 449.0, 449.0, 0.07071735686806971, 0.018922417755713964, 0.040330992588821], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 127.13333333333334, 109, 328, 113.0, 200.80000000000007, 328.0, 328.0, 0.07071568992584282, 0.05255335940777967, 0.03549596154480782], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 156.66666666666663, 110, 339, 114.0, 334.8, 339.0, 339.0, 0.07064342027183589, 0.019040609370143263, 0.04159959221085648], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 172.53333333333336, 108, 348, 113.0, 345.0, 348.0, 348.0, 0.07064208949881792, 0.019040250685228268, 0.041529822146766], "isController": false}, {"data": ["goToProfile", 15, 1, 6.666666666666667, 254.26666666666665, 116, 491, 220.0, 443.6, 491.0, 491.0, 0.0756807483312395, 0.17396225138874175, 0.048921494152400845], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 139.41176470588238, 109, 335, 113.0, 334.2, 335.0, 335.0, 0.09844229544270079, 0.07315877620302276, 0.04941341782963692], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 168.17647058823533, 108, 376, 114.0, 347.2, 376.0, 376.0, 0.09844229544270079, 0.04373579463199954, 0.055170211071862874], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 907.4, 648, 1455, 761.0, 1455.0, 1455.0, 1455.0, 0.06391491646320419, 18.793107615142723, 0.036451475795421136], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 1052.0, 788, 1229, 1101.0, 1229.0, 1229.0, 1229.0, 0.06427313511498464, 57.83307995658349, 0.036593005636753946], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 246.6, 110, 342, 330.0, 342.0, 342.0, 342.0, 0.06503303678268561, 0.11507799086936163, 0.03600950376541283], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 14, 0, 0.0, 114.71428571428571, 111, 122, 115.0, 119.0, 122.0, 122.0, 0.09102198180860678, 0.06764426577768531, 0.04568876821252332], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 14, 0, 0.0, 112.21428571428571, 110, 115, 112.0, 114.5, 115.0, 115.0, 0.09102849191797033, 0.024357233188988154, 0.05191468679696745], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 14, 0, 0.0, 128.64285714285717, 111, 331, 113.0, 224.0, 331.0, 331.0, 0.09102849191797033, 0.024535023212265437, 0.05351479700646302], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 14, 0, 0.0, 135.85714285714283, 109, 445, 111.5, 280.5, 445.0, 445.0, 0.09102849191797033, 0.024535023212265437, 0.05360369201810167], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 158.0, 109, 346, 112.0, 346.0, 346.0, 346.0, 0.06483318421700963, 0.04818169256752376, 0.036405352465606], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 725.3529411764707, 111, 1324, 872.0, 1302.4, 1324.0, 1324.0, 0.0814414172722874, 43.11558595602642, 0.0437616622911866], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 254.58823529411765, 108, 1304, 113.0, 1160.8, 1304.0, 1304.0, 0.0984440056286808, 10.444599097644872, 0.0568790101455234], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6c1fc48f-df4d-46db-b547-552ccad49dc6", 1, 0, 0.0, 214.0, 214, 214, 214.0, 214.0, 214.0, 214.0, 4.672897196261682, 1.4922240070093458, 2.788222838785047], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 569.1176470588235, 112, 1026, 658.0, 986.8, 1026.0, 1026.0, 0.08144258776636518, 14.095406398512955, 0.04384182502060019], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 197.41176470588235, 109, 673, 112.0, 580.9999999999999, 673.0, 673.0, 0.09844229544270079, 3.4287415310672302, 0.05697415708784527], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7a7a4be9-3cc0-4eb0-ad9e-7e4fc3a716ed", 3, 0, 0.0, 349.6666666666667, 227, 568, 254.0, 568.0, 568.0, 568.0, 0.033786447129841315, 0.033885430861667024, 0.02166643907740475], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 505.3571428571429, 116, 1191, 467.5, 969.5, 1191.0, 1191.0, 0.07446531246177004, 0.014060937558176025, 0.05096115935842814], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=21963c6e-a7a8-4716-86ea-7d855968a84b", 1, 0, 0.0, 433.0, 433, 433, 433.0, 433.0, 433.0, 433.0, 2.3094688221709005, 0.417238019630485, 1.5922704965357968], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 14, 0, 0.0, 268.6428571428571, 224, 564, 230.0, 503.0, 564.0, 564.0, 0.09095575002761157, 0.14096364774787068, 0.2045616135874897], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8641aadf-28dc-4c5a-8a64-a64f10b14f76", 1, 0, 0.0, 499.0, 499, 499, 499.0, 499.0, 499.0, 499.0, 2.004008016032064, 0.36205222945891785, 1.3816695891783568], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 421.5238095238096, 146, 717, 439.0, 668.4000000000001, 713.9, 717.0, 0.10247251540747464, 0.06294454315556793, 0.04633278772818433], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 126.00000000000003, 109, 329, 113.0, 163.39999999999986, 329.0, 329.0, 0.08144453866459701, 0.06052665422242025, 0.0408813406968778], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 207.17647058823528, 110, 356, 114.0, 352.0, 356.0, 356.0, 0.08135100085657818, 0.09364150707514439, 0.042376543874508905], "isController": false}, {"data": ["login", 21, 0, 0.0, 1965.4761904761904, 1271, 3078, 1743.0, 2882.8, 3058.9999999999995, 3078.0, 0.09801725103618236, 28.05447990617182, 0.18658557343592472], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/f861d12e-d5b1-4deb-a78f-5296f7a97811", 3, 0, 0.0, 282.3333333333333, 204, 439, 204.0, 439.0, 439.0, 439.0, 0.03415456077234847, 0.02813971136549934, 0.021902501536955235], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=10cdd012-6b60-49a4-a2d1-0b27d8434924", 1, 0, 0.0, 207.0, 207, 207, 207.0, 207.0, 207.0, 207.0, 4.830917874396135, 0.8727732487922706, 3.330691425120773], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 129.0, 110, 339, 116.0, 166.99999999999983, 339.0, 339.0, 0.09087070168217705, 0.07356622235793435, 0.03230169473858637], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8dce43cd-7201-4292-8e88-57fb996643e8", 1, 0, 0.0, 412.0, 412, 412, 412.0, 412.0, 412.0, 412.0, 2.4271844660194173, 0.43850500606796117, 1.6734299150485439], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8ea52df9-bfc2-44e5-ac53-f6fc986cddce", 1, 0, 0.0, 241.0, 241, 241, 241.0, 241.0, 241.0, 241.0, 4.149377593360996, 0.7496434128630706, 2.8608013485477177], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=761b29fb-ea02-40bf-9724-aafbf74c3074", 1, 0, 0.0, 551.0, 551, 551, 551.0, 551.0, 551.0, 551.0, 1.8148820326678765, 0.32788396098003625, 1.2512760889292196], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 889.235294117647, 224, 1441, 1021.0, 1417.0, 1441.0, 1441.0, 0.08130781224591309, 57.270952044233844, 0.17062590126122765], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 354.26666666666665, 222, 671, 232.0, 606.8000000000001, 671.0, 671.0, 0.07060385120473704, 0.109422179552654, 0.15878971613721624], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, 28.571428571428573, 992.2857142857143, 116, 1567, 1213.0, 1567.0, 1567.0, 1567.0, 0.08908572592140093, 76.13359597714316, 0.16034933535685197], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f17f3923-b9c1-4e71-befb-08b6b444070a", 3, 0, 0.0, 572.3333333333333, 207, 1296, 214.0, 1296.0, 1296.0, 1296.0, 0.06166241881114857, 0.027900638719888186, 0.039542631854805554], "isController": false}, {"data": ["register", 24, 6, 25.0, 734.7916666666667, 191, 1298, 773.5, 1134.0, 1264.0, 1298.0, 0.09372730041942967, 0.029564373081519317, 0.04228712186892237], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/dd6ccf72-8b16-4980-af19-4282d5cd6a0d", 3, 0, 0.0, 290.0, 205, 433, 232.0, 433.0, 433.0, 433.0, 0.01705194591122757, 0.023507484028010665, 0.010935004376666118], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7672ae04-5f6a-4e3d-802c-6bdc6b63edae", 3, 0, 0.0, 366.33333333333337, 212, 644, 243.0, 644.0, 644.0, 644.0, 0.0204024727797009, 0.028126455801443136, 0.013083616984378507], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 423.4117647058823, 222, 1418, 232.0, 1275.6, 1418.0, 1418.0, 0.09837849098968761, 13.980986231713175, 0.21829423089721184], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 18, 0, 0.0, 130.55555555555557, 112, 340, 116.0, 176.20000000000027, 340.0, 340.0, 0.09410977382284358, 0.0730637404191022, 0.03345308366358893], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 15, 0, 0.0, 410.7333333333333, 225, 681, 451.0, 676.2, 681.0, 681.0, 0.10772766446423442, 0.16695683936009767, 0.24228204224719907], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 162.66666666666666, 110, 340, 114.0, 340.0, 340.0, 340.0, 0.06313042746313885, 0.04691626494086783, 0.03168851534770836], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 163.0, 109, 343, 112.0, 343.0, 343.0, 343.0, 0.06312954181981426, 0.016892084432254987, 0.03600356681911282], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 213.8888888888889, 110, 350, 112.0, 350.0, 350.0, 350.0, 0.06302565144013612, 0.01698738261472419, 0.03705218961617378], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 162.33333333333334, 108, 352, 111.0, 352.0, 352.0, 352.0, 0.0630243273903727, 0.016987025741936387, 0.03711295841444798], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 116.0, 116, 116, 116.0, 116.0, 116.0, 116.0, 8.620689655172413, 2.5424299568965516, 5.329000538793103], "isController": false}, {"data": ["https://demoqa.com/books", 55, 0, 0.0, 1109.345454545455, 867, 1949, 1000.0, 1565.4, 1600.0, 1949.0, 0.2433337610108527, 291.11177467183126, 0.4804891257460392], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/886c9c86-b27d-41c1-a5be-b95c22422cc0", 2, 0, 0.0, 464.5, 438, 491, 464.5, 491.0, 491.0, 491.0, 0.01265798750656633, 0.025019303430947517, 0.007867977585868623], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8ea52df9-bfc2-44e5-ac53-f6fc986cddce", 3, 0, 0.0, 279.3333333333333, 206, 422, 210.0, 422.0, 422.0, 422.0, 0.07353842382644932, 0.03327422171834783, 0.04715842934183111], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 6, 25.0, 734.7916666666667, 191, 1298, 773.5, 1134.0, 1264.0, 1298.0, 0.09474369855713242, 0.029884975228470483, 0.04274569212245623], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 12, 0, 0.0, 168.25, 110, 338, 113.5, 337.7, 338.0, 338.0, 0.06596016006332175, 0.017778324392067193, 0.038841773943538105], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 12, 0, 0.0, 132.25, 109, 343, 113.5, 276.4000000000002, 343.0, 343.0, 0.06595979750342167, 0.01777822667084412, 0.03877714657916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 18, 0, 0.0, 248.2222222222222, 109, 1124, 113.0, 885.5000000000003, 1124.0, 1124.0, 0.09775489589103588, 9.796756794644118, 0.056535763357120364], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 18, 0, 0.0, 223.0, 110, 875, 113.0, 686.0000000000003, 875.0, 875.0, 0.09775436500393733, 3.2170902123442042, 0.0566309195698808], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 12, 0, 0.0, 151.08333333333334, 111, 344, 113.0, 341.6, 344.0, 344.0, 0.06596124776693692, 0.017649787000137418, 0.03761852411708121], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 18, 0, 0.0, 164.94444444444446, 110, 346, 114.5, 341.5, 346.0, 346.0, 0.09775967413441955, 0.07265147657841141, 0.04907077393075356], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 12, 0, 0.0, 151.5, 110, 349, 114.5, 344.5, 349.0, 349.0, 0.06595907239557854, 0.049018412200229754, 0.03310836251106188], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 18, 0, 0.0, 173.88888888888889, 110, 335, 113.5, 335.0, 335.0, 335.0, 0.0977559576825321, 0.04247122987856537, 0.054839225392653096], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 12, 0, 0.0, 135.00000000000003, 115, 337, 116.5, 272.5000000000002, 337.0, 337.0, 0.06791978673186966, 0.05346030088465522, 0.024143361689844295], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 587.2857142857144, 343, 1296, 490.0, 1161.0, 1296.0, 1296.0, 0.07348927056649729, 0.013733102388926218, 0.05001637924925461], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ecd84c06-fcbf-4cdd-8fa3-ddfadff956af", 1, 0, 0.0, 436.0, 436, 436, 436.0, 436.0, 436.0, 436.0, 2.293577981651376, 0.4143671158256881, 1.581314506880734], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1002.5714285714287, 798, 1845, 869.0, 1596.2000000000003, 1827.9999999999998, 1845.0, 0.0998293393674623, 0.05166948228979982, 0.04591759652546361], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 12, 0, 0.0, 324.0, 226, 693, 230.0, 688.8000000000001, 693.0, 693.0, 0.0659177675849378, 0.10215966519267215, 0.14825060424620287], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/10cdd012-6b60-49a4-a2d1-0b27d8434924", 3, 0, 0.0, 331.0, 233, 459, 301.0, 459.0, 459.0, 459.0, 0.06903852349611082, 0.031238134003774107, 0.044272751070097115], "isController": false}, {"data": ["addBook", 62, 8, 12.903225806451612, 1034.4032258064517, 570, 1940, 907.0, 1840.6000000000001, 1885.5, 1940.0, 0.30113167225217347, 82.47833718854729, 1.0980150201563943], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d9a6cc9b-4c71-4b59-8141-76635fc3936e", 1, 0, 0.0, 695.0, 695, 695, 695.0, 695.0, 695.0, 695.0, 1.4388489208633093, 0.2599482913669065, 0.9920188848920864], "isController": false}, {"data": ["https://demoqa.com/books-0", 55, 0, 0.0, 197.01818181818177, 110, 709, 115.0, 458.2, 467.79999999999995, 709.0, 0.2442967806126075, 0.18155258793573661, 0.11809268203441475], "isController": false}, {"data": ["https://demoqa.com/books-3", 55, 0, 0.0, 708.3454545454546, 540, 1122, 660.0, 989.0, 1092.0, 1122.0, 0.24440316746505036, 71.86264618364454, 0.12291760863720794], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0d2b9f15-d9a8-4308-8d73-446374e3befa", 1, 0, 0.0, 437.0, 437, 437, 437.0, 437.0, 437.0, 437.0, 2.288329519450801, 0.730745852402746, 1.365399742562929], "isController": false}, {"data": ["https://demoqa.com/books-1", 55, 0, 0.0, 165.09090909090912, 109, 454, 115.0, 338.4, 343.4, 454.0, 0.24497686082196415, 0.4334942107513663, 0.1191391373919318], "isController": false}, {"data": ["https://demoqa.com/books-2", 55, 0, 0.0, 900.4909090909092, 755, 1215, 867.0, 1138.8, 1207.0, 1215.0, 0.2441352065161906, 219.673287967186, 0.12254442983332224], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 15, 0, 0.0, 130.6, 112, 339, 115.0, 208.80000000000007, 339.0, 339.0, 0.1078609025800328, 0.08057967819699714, 0.038341180213996025], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 8, 4.4692737430167595, 170.05027932960903, 109, 1090, 117.0, 282.0, 354.0, 635.5999999999935, 0.7472468753391833, 1.5236667748574386, 0.3621760016865237], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 116.0, 113, 121, 115.0, 121.0, 121.0, 121.0, 0.060761134477893074, 0.04705427699313399, 0.021598684521438552], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/21963c6e-a7a8-4716-86ea-7d855968a84b", 3, 0, 0.0, 409.0, 206, 609, 412.0, 609.0, 609.0, 609.0, 0.026347221246399214, 0.03133878464659594, 0.016895841749806788], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7a7a4be9-3cc0-4eb0-ad9e-7e4fc3a716ed", 1, 0, 0.0, 559.0, 559, 559, 559.0, 559.0, 559.0, 559.0, 1.7889087656529516, 0.3231915250447227, 1.2333687388193202], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 117.99999999999999, 112, 145, 116.0, 131.20000000000002, 145.0, 145.0, 0.07011442674444694, 0.05689950060999551, 0.024923487631815122], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 379.0, 221, 683, 232.0, 683.0, 683.0, 683.0, 0.06297405468946794, 0.09759748514861877, 0.14163012495102018], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8641aadf-28dc-4c5a-8a64-a64f10b14f76", 3, 0, 0.0, 307.3333333333333, 220, 465, 237.0, 465.0, 465.0, 465.0, 0.0253592561284869, 0.025433550824175824, 0.016262283389687236], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 18, 0, 0.0, 440.5, 223, 1466, 233.0, 1034.0000000000007, 1466.0, 1466.0, 0.09769176078544176, 13.120503804551351, 0.21693379822852277], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8dce43cd-7201-4292-8e88-57fb996643e8", 3, 0, 0.0, 593.6666666666666, 253, 990, 538.0, 990.0, 990.0, 990.0, 0.0354786064003406, 0.03558254763002909, 0.02275158027626008], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 14, 0, 0.0, 152.42857142857144, 110, 371, 117.0, 354.0, 371.0, 371.0, 0.09814024240639874, 0.08136822832327396, 0.03488578929289955], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f17f3923-b9c1-4e71-befb-08b6b444070a", 1, 0, 0.0, 287.0, 287, 287, 287.0, 287.0, 287.0, 287.0, 3.484320557491289, 0.6294915069686412, 2.4022756968641117], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 119.05882352941178, 111, 182, 115.0, 137.19999999999996, 182.0, 182.0, 0.07996688430203022, 0.0620836650587051, 0.028425728404237304], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=dd6ccf72-8b16-4980-af19-4282d5cd6a0d", 1, 0, 0.0, 700.0, 700, 700, 700.0, 700.0, 700.0, 700.0, 1.4285714285714286, 0.25809151785714285, 0.9849330357142858], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f861d12e-d5b1-4deb-a78f-5296f7a97811", 1, 0, 0.0, 748.0, 748, 748, 748.0, 748.0, 748.0, 748.0, 1.3368983957219251, 0.2415294953208556, 0.9217287767379679], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 15, 0, 0.0, 142.79999999999998, 109, 336, 114.0, 332.4, 336.0, 336.0, 0.10781438675176815, 0.08012377765439022, 0.05411776835000863], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7672ae04-5f6a-4e3d-802c-6bdc6b63edae", 1, 0, 0.0, 1191.0, 1191, 1191, 1191.0, 1191.0, 1191.0, 1191.0, 0.8396305625524769, 0.15169106842989083, 0.5788859151973131], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 15, 0, 0.0, 194.0, 110, 440, 112.0, 379.40000000000003, 440.0, 440.0, 0.10781671159029649, 0.028849393530997306, 0.061489218328840974], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/761b29fb-ea02-40bf-9724-aafbf74c3074", 3, 0, 0.0, 344.3333333333333, 239, 490, 304.0, 490.0, 490.0, 490.0, 0.019202826656083777, 0.026472646773605075, 0.012314312666824557], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 15, 0, 0.0, 202.73333333333338, 109, 344, 113.0, 344.0, 344.0, 344.0, 0.10781748655875334, 0.02906018192403899, 0.0633848895589546], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 15, 0, 0.0, 213.2, 110, 456, 114.0, 420.0, 456.0, 456.0, 0.10781593663298017, 0.029059764170607936, 0.06348926737274126], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 33.333333333333336, 0.45454545454545453], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 5.555555555555555, 0.07575757575757576], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 5.555555555555555, 0.07575757575757576], "isController": false}, {"data": ["401/Unauthorized", 10, 55.55555555555556, 0.7575757575757576], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1320, 18, "401/Unauthorized", 10, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 8, "401/Unauthorized", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
